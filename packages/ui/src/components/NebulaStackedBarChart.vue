<script setup lang="ts">
import { computed, useId } from 'vue'
import { useI18n } from '../utils/i18n'
import {
  CHART_BOTTOM,
  CHART_HEIGHT,
  CHART_MARGIN,
  CHART_TOP,
  chartWidth,
  extent,
  isFiniteNumber,
  LABEL_OFFSET,
  labelStep,
  linearScale,
  niceTicks,
  stackSeries,
} from '../utils/chartScale'
import { formatShare as shareOf } from '../utils/chartFormat'
import { seriesColor } from '../utils/chartPalette'
import { resolveStackMode, type ChartSelection, type ChartSeries, type ChartTooltipItem, type StackMode } from '../utils/chartTypes'
import { formatNumber } from '../utils/region'
import { useActiveMark, useRovingMarks } from '../utils/useRovingMarks'
import ChartDataTable from './internal/ChartDataTable.vue'
import ChartYAxis from './internal/ChartYAxis.vue'

const BAR_SHARE = 0.6

const props = withDefaults(
  defineProps<{
    categories: string[]
    series: ChartSeries[]
    mode?: StackMode
    hiddenIds?: string[]
    dataToggle?: boolean
    ariaLabel: string
    region?: string
  }>(),
  { mode: 'absolute', hiddenIds: () => [], dataToggle: false },
)
const emit = defineEmits<{ select: [selection: ChartSelection] }>()
const i18n = useI18n()
const uid = useId()

const mode = computed(() => resolveStackMode(props.mode))
const count = computed(() => props.categories.length)
const width = computed(() => chartWidth(count.value))
const band = computed(() => (width.value - CHART_MARGIN.left - CHART_MARGIN.right) / Math.max(1, count.value))
const every = computed(() => labelStep(band.value))

const visible = computed(() => props.series.map((entry, position) => ({ entry, position })).filter(({ entry }) => !props.hiddenIds.includes(entry.id)))
const stacked = computed(() =>
  stackSeries(
    visible.value.map(({ entry }) => ({ values: props.categories.map((_, index) => entry.values[index]) })),
    mode.value,
  ),
)
const empty = computed(() => count.value === 0 || visible.value.length === 0)
const percent = computed(() => mode.value === 'percent')

const axis = computed(() => {
  if (percent.value) {
    const ticks = niceTicks(0, 1)
    return { ticks, y: linearScale([0, 1], [CHART_BOTTOM, CHART_TOP]) }
  }
  const totals = props.categories.map((_, index) => stacked.value.reduce((sum, cells) => Math.max(sum, cells[index].end), 0))
  const ticks = niceTicks(0, extent(totals)[1])
  return { ticks, y: linearScale([ticks[0], ticks[ticks.length - 1]], [CHART_BOTTOM, CHART_TOP]) }
})

const format = (value: number) => formatNumber(value, {}, { region: props.region })
const formatShare = (value: number) => shareOf(value, props.region)
const formatTick = (value: number) => (percent.value ? formatShare(value) : format(value))
const raw = (seriesIndex: number, index: number) => {
  const value = visible.value[seriesIndex].entry.values[index]
  return isFiniteNumber(value) ? Math.max(0, value) : 0
}
const label = (seriesIndex: number, index: number) => {
  const cell = stacked.value[seriesIndex][index]
  return percent.value ? `${format(raw(seriesIndex, index))} (${formatShare(cell.end - cell.start)})` : format(raw(seriesIndex, index))
}
const colorOf = (seriesIndex: number, index: number) => {
  const { entry, position } = visible.value[seriesIndex]
  return seriesColor(position, entry.pointColors?.[index] ?? entry.color)
}
const xAt = (index: number) => CHART_MARGIN.left + (index + 0.5) * band.value

const segments = computed(() =>
  props.categories.flatMap((_, index) =>
    visible.value.flatMap(({ entry }, seriesIndex) => {
      const cell = stacked.value[seriesIndex][index]
      if (cell.end <= cell.start) return []
      const y = axis.value.y(cell.end)
      return [
        {
          id: `s${seriesIndex}c${index}`,
          seriesId: entry.id,
          index,
          seriesIndex,
          x: xAt(index) - (band.value * BAR_SHARE) / 2,
          y,
          width: band.value * BAR_SHARE,
          height: axis.value.y(cell.start) - y,
          color: colorOf(seriesIndex, index),
          name: `${props.categories[index]}: ${entry.label} ${label(seriesIndex, index)}`,
        },
      ]
    }),
  ),
)
const neighbor = (id: string, key: string): string | undefined => {
  const here = segments.value.find((segment) => segment.id === id)
  if (!here) return undefined
  const column = (index: number) => segments.value.filter((segment) => segment.index === index)
  if (key === 'ArrowUp' || key === 'ArrowDown') {
    const stack = column(here.index)
    return (stack[stack.indexOf(here) + (key === 'ArrowUp' ? 1 : -1)] ?? here).id
  }
  if (key !== 'ArrowRight' && key !== 'ArrowLeft') return undefined
  const direction = key === 'ArrowRight' ? 1 : -1
  for (let index = here.index + direction; index >= 0 && index < count.value; index += direction) {
    const stack = column(index)
    if (stack.length > 0)
      return stack.reduce((best, segment) =>
        Math.abs(segment.seriesIndex - here.seriesIndex) < Math.abs(best.seriesIndex - here.seriesIndex) ? segment : best,
      ).id
  }
  return here.id
}
const roving = useRovingMarks(() => segments.value.map((segment) => segment.id), undefined, neighbor)
const { active, release, onFocus, onKey } = useActiveMark<number>(roving)

const tooltipItems = computed<ChartTooltipItem[]>(() =>
  active.value === null
    ? []
    : visible.value.map(({ entry }, seriesIndex) => ({
        id: entry.id,
        label: entry.label,
        value: label(seriesIndex, active.value!),
        color: colorOf(seriesIndex, active.value!),
      })),
)
const table = computed(() => ({
  head: [i18n.t('nebula.chart.category'), ...visible.value.map(({ entry }) => entry.label)],
  rows: props.categories.map((category, index) => ({ head: category, cells: visible.value.map((_, seriesIndex) => label(seriesIndex, index)) })),
}))

const choose = (seriesId: string, index: number) => emit('select', { seriesId, index })
const pick = (row: number, column: number) => choose(visible.value[column].entry.id, row)
</script>

<template>
  <div class="chart" role="group" :aria-label="ariaLabel" :aria-describedby="`${uid}-hint`">
    <span :id="`${uid}-hint`" class="sr-only">{{ i18n.t('nebula.chart.hint') }}</span>
    <p v-if="empty" class="chart-empty">{{ i18n.t('nebula.chart.empty') }}</p>
    <div v-else class="chart-scroll" tabindex="-1">
      <div :ref="(element) => (roving.root.value = element as HTMLElement | null)" class="chart-plot" :style="{ minWidth: `${width}px` }">
        <svg class="chart-svg" :viewBox="`0 0 ${width} ${CHART_HEIGHT}`">
          <ChartYAxis :ticks="axis.ticks" :y="axis.y" :format="formatTick" :width="width" />
          <template v-for="(category, index) in categories" :key="index">
            <text
              v-if="index % every === 0"
              class="chart-label"
              :class="{ on: active === index }"
              text-anchor="middle"
              :x="xAt(index)"
              :y="CHART_BOTTOM + LABEL_OFFSET"
            >
              {{ category }}
            </text>
          </template>
          <rect
            v-for="segment in segments"
            :key="segment.id"
            class="chart-mark seg"
            role="button"
            :data-mark="segment.id"
            :tabindex="roving.tabbable.value === segment.id ? 0 : -1"
            :aria-label="segment.name"
            :x="segment.x"
            :y="segment.y"
            :width="segment.width"
            :height="segment.height"
            :style="{ fill: segment.color }"
            @focus="onFocus(segment.id, segment.index)"
            @blur="release"
            @pointerenter="active = segment.index"
            @pointerleave="release"
            @click="choose(segment.seriesId, segment.index)"
            @keydown="onKey($event, () => choose(segment.seriesId, segment.index))"
          />
        </svg>
        <div v-if="active !== null" class="glass chart-tip" aria-hidden="true" :style="{ left: `${(xAt(active) / width) * 100}%` }">
          <slot name="tooltip" :index="active" :items="tooltipItems">
            <strong>{{ categories[active] }}</strong>
            <span v-for="item in tooltipItems" :key="item.id" class="chart-tip-row">
              <i class="chart-swatch" :style="{ background: item.color }" />{{ item.label }}<b class="n-num">{{ item.value }}</b>
            </span>
          </slot>
        </div>
      </div>
    </div>
    <ChartDataTable v-if="!empty" pickable :toggle="dataToggle" :caption="ariaLabel" :head="table.head" :rows="table.rows" @pick="pick" />
  </div>
</template>

<style scoped src="../styles/chart.css"></style>

<style scoped>
.chart-plot {
  position: relative;
}
.seg {
  stroke: var(--card);
  stroke-width: 1;
}
.seg:focus-visible {
  stroke: var(--text);
  stroke-width: 2;
}
</style>
