<script setup lang="ts">
import { computed, useId } from 'vue'
import { useI18n } from '../utils/i18n'
import { calendarYear, parseIsoDate } from '../utils/calendarYear'
import { isFiniteNumber } from '../utils/chartScale'
import { hasColor, intensityScale, rampColor } from '../utils/chartPalette'
import type { ChartDay, ChartTooltipItem } from '../utils/chartTypes'
import { DAYS_PER_WEEK } from '../utils/date/iso'
import { formatDate, formatNumber, useRegion } from '../utils/region'
import { useActiveMark, useRovingMarks } from '../utils/useRovingMarks'
import ChartDataTable from './internal/ChartDataTable.vue'

const CELL = 24
const GAP = 4
const LABEL_WIDTH = 48
const HEAD_HEIGHT = 24
const LABEL_BASELINE = 4
const LABEL_GAP = 8
const EDGE = 8
const SAMPLE_SUNDAY = 3

const props = defineProps<{ year: number; days: ChartDay[]; ariaLabel: string; region?: string }>()
const emit = defineEmits<{ select: [date: string] }>()
const i18n = useI18n()
const uid = useId()

const format = (value: number) => formatNumber(value, {}, { region: props.region })
const grid = computed(() => calendarYear(props.year, useRegion(props.region).firstDayOfWeek))
const empty = computed(() => grid.value.length === 0)
const weeks = computed(() => (grid.value.length === 0 ? 0 : grid.value[grid.value.length - 1].week + 1))
const width = computed(() => LABEL_WIDTH + weeks.value * (CELL + GAP) + EDGE)
const height = computed(() => HEAD_HEIGHT + DAYS_PER_WEEK * (CELL + GAP) + EDGE)

const data = computed(() => {
  const map = new Map<string, ChartDay>()
  for (const entry of Array.isArray(props.days) ? props.days : []) {
    const date = parseIsoDate(entry?.date)
    if (date && date.getFullYear() === props.year && isFiniteNumber(entry.value) && !map.has(entry.date)) map.set(entry.date, entry)
  }
  return map
})
const intensity = computed(() => intensityScale([...data.value.values()].map((entry) => entry.value)))
const dateLabel = (date: string) => formatDate(date, { day: 'numeric', month: 'short', year: 'numeric' }, { region: props.region })

const cells = computed(() =>
  grid.value.map((day) => {
    const entry = data.value.get(day.date)
    const own = entry?.color
    return {
      id: `d${day.date}`,
      date: day.date,
      value: entry?.value ?? null,
      x: LABEL_WIDTH + day.week * (CELL + GAP),
      y: HEAD_HEIGHT + day.row * (CELL + GAP),
      color: hasColor(own) ? own : entry ? rampColor(intensity.value(entry.value)) : 'transparent',
      name: `${dateLabel(day.date)}: ${entry ? format(entry.value) : i18n.t('nebula.chart.noData')}`,
    }
  }),
)
const months = computed(() =>
  grid.value
    .filter((day) => day.date.endsWith('-01'))
    .map((day) => ({
      key: day.date,
      x: LABEL_WIDTH + day.week * (CELL + GAP),
      text: formatDate(day.date, { month: 'short' }, { region: props.region }),
    })),
)
const weekdays = computed(() => {
  const first = useRegion(props.region).firstDayOfWeek
  return Array.from({ length: DAYS_PER_WEEK }, (_, row) => ({
    row,
    text: formatDate(new Date(2021, 0, SAMPLE_SUNDAY + ((first + row) % DAYS_PER_WEEK), 12), { weekday: 'short' }, { region: props.region }),
  }))
})

const roving = useRovingMarks(
  () => cells.value.map((cell) => cell.id),
  () => ({ across: DAYS_PER_WEEK, down: 1 }),
)
const { active, release, onFocus, onKey } = useActiveMark(roving)
const current = computed(() => cells.value.find((cell) => cell.id === active.value) ?? null)
const tooltipItems = computed<ChartTooltipItem[]>(() =>
  current.value
    ? [
        {
          id: current.value.id,
          label: dateLabel(current.value.date),
          value: current.value.value === null ? i18n.t('nebula.chart.noData') : format(current.value.value),
          color: current.value.color,
        },
      ]
    : [],
)

const choose = (date: string) => emit('select', date)
const listed = computed(() => cells.value.filter((cell) => cell.value !== null))
const table = computed(() => ({
  head: [i18n.t('nebula.chart.date'), i18n.t('nebula.chart.value')],
  rows: listed.value.map((cell) => ({ head: dateLabel(cell.date), cells: [format(cell.value!)] })),
}))
const pick = (row: number) => choose(listed.value[row].date)
</script>

<template>
  <div class="chart" role="group" :aria-label="ariaLabel" :aria-describedby="`${uid}-hint`">
    <span :id="`${uid}-hint`" class="sr-only">{{ i18n.t('nebula.chart.hint') }}</span>
    <p v-if="empty" class="chart-empty">{{ i18n.t('nebula.chart.empty') }}</p>
    <div v-else class="chart-scroll" tabindex="-1">
      <div :ref="(element) => (roving.root.value = element as HTMLElement | null)" class="chart-plot" :style="{ minWidth: `${width}px` }">
        <svg class="chart-svg" :viewBox="`0 0 ${width} ${height}`">
          <text v-for="month in months" :key="month.key" class="chart-label" text-anchor="start" :x="month.x" :y="HEAD_HEIGHT - LABEL_GAP">
            {{ month.text }}
          </text>
          <text
            v-for="weekday in weekdays"
            :key="weekday.row"
            class="chart-label"
            text-anchor="end"
            :x="LABEL_WIDTH - LABEL_GAP"
            :y="HEAD_HEIGHT + weekday.row * (CELL + GAP) + CELL / 2 + LABEL_BASELINE"
          >
            {{ weekday.text }}
          </text>
          <rect
            v-for="cell in cells"
            :key="cell.id"
            class="chart-mark cell"
            :class="{ blank: cell.value === null }"
            role="button"
            :data-mark="cell.id"
            :tabindex="roving.tabbable.value === cell.id ? 0 : -1"
            :aria-label="cell.name"
            :x="cell.x"
            :y="cell.y"
            :width="CELL"
            :height="CELL"
            :style="{ fill: cell.color }"
            @focus="onFocus(cell.id)"
            @blur="release"
            @pointerenter="active = cell.id"
            @pointerleave="release"
            @click="choose(cell.date)"
            @keydown="onKey($event, () => choose(cell.date))"
          />
        </svg>
        <div v-if="current" class="glass chart-tip" aria-hidden="true" :style="{ left: `${((current.x + CELL / 2) / width) * 100}%` }">
          <slot name="tooltip" :date="current.date" :items="tooltipItems">
            <span v-for="item in tooltipItems" :key="item.id" class="chart-tip-row">
              <i class="chart-swatch" :style="{ background: item.color }" />{{ item.label }}<b class="n-num">{{ item.value }}</b>
            </span>
          </slot>
        </div>
      </div>
    </div>
    <ChartDataTable v-if="!empty && listed.length" pickable :caption="ariaLabel" :head="table.head" :rows="table.rows" @pick="pick" />
  </div>
</template>

<style scoped src="../styles/chart.css"></style>

<style scoped>
.chart-plot {
  position: relative;
}
.cell {
  stroke: var(--text-3);
  stroke-width: 1;
}
.cell.blank {
  stroke-dasharray: 2 3;
}
.cell:focus-visible {
  stroke: var(--text);
  stroke-width: 3;
}
</style>
