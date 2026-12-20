<script setup lang="ts">
import { computed, useId } from 'vue'
import { useI18n } from '../utils/i18n'
import { isFiniteNumber, labelStep } from '../utils/chartScale'
import { hasColor, intensityScale, rampColor } from '../utils/chartPalette'
import type { ChartCellSelection, ChartTooltipItem } from '../utils/chartTypes'
import { formatNumber } from '../utils/region'
import { useActiveMark, useRovingMarks } from '../utils/useRovingMarks'
import ChartDataTable from './internal/ChartDataTable.vue'

const CELL = 32
const LABEL_WIDTH = 96
const HEAD_HEIGHT = 32
const LABEL_GAP = 8
const LABEL_BASELINE = 4
const EDGE = 8
const GAP = 2

const props = defineProps<{
  rows: string[]
  cols: string[]
  values: (number | null)[][]
  cellColors?: (string | null)[][]
  ariaLabel: string
  region?: string
}>()
const emit = defineEmits<{ select: [selection: ChartCellSelection] }>()
const i18n = useI18n()
const uid = useId()

const rowCount = computed(() => props.rows.length)
const colCount = computed(() => props.cols.length)
const empty = computed(() => rowCount.value === 0 || colCount.value === 0)
const width = computed(() => LABEL_WIDTH + colCount.value * CELL + EDGE)
const height = computed(() => HEAD_HEIGHT + rowCount.value * CELL + EDGE)
const every = labelStep(CELL)
const format = (value: number) => formatNumber(value, {}, { region: props.region })

const valueAt = (row: number, col: number): number | null => {
  const value = props.values[row]?.[col]
  return isFiniteNumber(value) ? value : null
}
const intensity = computed(() => intensityScale(props.rows.flatMap((_, row) => props.cols.map((__, col) => valueAt(row, col))).filter(isFiniteNumber)))
const colorAt = (row: number, col: number, value: number | null) => {
  const own = props.cellColors?.[row]?.[col]
  if (hasColor(own)) return own
  return value === null ? 'transparent' : rampColor(intensity.value(value))
}
const nameOf = (row: number, col: number) => {
  const value = valueAt(row, col)
  return `${props.rows[row]}, ${props.cols[col]}: ${value === null ? i18n.t('nebula.chart.noData') : format(value)}`
}

const cells = computed(() =>
  props.rows.flatMap((_, row) =>
    props.cols.map((__, col) => {
      const value = valueAt(row, col)
      return {
        id: `r${row}c${col}`,
        row,
        col,
        value,
        x: LABEL_WIDTH + col * CELL,
        y: HEAD_HEIGHT + row * CELL,
        color: colorAt(row, col, value),
        name: nameOf(row, col),
      }
    }),
  ),
)
const roving = useRovingMarks(
  () => cells.value.map((cell) => cell.id),
  () => ({ across: 1, down: colCount.value }),
)
const { active, release, onFocus, onKey } = useActiveMark(roving)
const current = computed(() => cells.value.find((cell) => cell.id === active.value) ?? null)
const tooltipItems = computed<ChartTooltipItem[]>(() =>
  current.value
    ? [
        {
          id: current.value.id,
          label: props.cols[current.value.col],
          value: current.value.value === null ? '' : format(current.value.value),
          color: current.value.color,
        },
      ]
    : [],
)

const choose = (row: number, col: number) => {
  if (valueAt(row, col) !== null) emit('select', { row, col })
}
const table = computed(() => ({
  head: [i18n.t('nebula.chart.row'), ...props.cols],
  rows: props.rows.map((row, index) => ({
    head: row,
    cells: props.cols.map((_, col) => {
      const value = valueAt(index, col)
      return value === null ? '' : format(value)
    }),
  })),
}))
</script>

<template>
  <div class="chart" role="group" :aria-label="ariaLabel" :aria-describedby="`${uid}-hint`">
    <span :id="`${uid}-hint`" class="sr-only">{{ i18n.t('nebula.chart.hint') }}</span>
    <p v-if="empty" class="chart-empty">{{ i18n.t('nebula.chart.empty') }}</p>
    <div v-else class="chart-scroll" tabindex="-1">
      <div :ref="(element) => (roving.root.value = element as HTMLElement | null)" class="chart-plot" :style="{ minWidth: `${width}px` }">
        <svg class="chart-svg" :viewBox="`0 0 ${width} ${height}`">
          <template v-for="(label, col) in cols" :key="`h${col}`">
            <text v-if="col % every === 0" class="chart-label" text-anchor="middle" :x="LABEL_WIDTH + (col + 0.5) * CELL" :y="HEAD_HEIGHT - LABEL_GAP">
              {{ label }}
            </text>
          </template>
          <text
            v-for="(label, row) in rows"
            :key="`l${row}`"
            class="chart-label"
            text-anchor="end"
            :x="LABEL_WIDTH - LABEL_GAP"
            :y="HEAD_HEIGHT + (row + 0.5) * CELL + LABEL_BASELINE"
          >
            {{ label }}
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
            :x="cell.x + GAP / 2"
            :y="cell.y + GAP / 2"
            :width="CELL - GAP"
            :height="CELL - GAP"
            :style="{ fill: cell.color }"
            @focus="onFocus(cell.id)"
            @blur="release"
            @pointerenter="active = cell.id"
            @pointerleave="release"
            @click="choose(cell.row, cell.col)"
            @keydown="onKey($event, () => choose(cell.row, cell.col))"
          />
        </svg>
        <div v-if="current" class="glass chart-tip" aria-hidden="true" :style="{ left: `${((current.x + CELL / 2) / width) * 100}%` }">
          <slot name="tooltip" :row="current.row" :col="current.col" :items="tooltipItems">
            <strong>{{ rows[current.row] }}</strong>
            <span v-for="item in tooltipItems" :key="item.id" class="chart-tip-row">
              <i class="chart-swatch" :style="{ background: item.color }" />{{ item.label
              }}<b class="n-num">{{ item.value || i18n.t('nebula.chart.noData') }}</b>
            </span>
          </slot>
        </div>
      </div>
    </div>
    <ChartDataTable v-if="!empty" pickable :caption="ariaLabel" :head="table.head" :rows="table.rows" @pick="choose" />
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
