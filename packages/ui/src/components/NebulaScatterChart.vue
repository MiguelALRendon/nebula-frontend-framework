<script setup lang="ts">
import { computed, useId } from 'vue'
import { useI18n } from '../utils/i18n'
import {
  axisScale,
  CHART_BOTTOM,
  CHART_HEIGHT,
  CHART_MARGIN,
  CHART_MIN_WIDTH,
  CHART_TOP,
  extent,
  isFiniteNumber,
  LABEL_OFFSET,
  linearScale,
  niceTicks,
} from '../utils/chartScale'
import { seriesColor } from '../utils/chartPalette'
import type { ChartPoint, ChartTooltipItem } from '../utils/chartTypes'
import { formatNumber } from '../utils/region'
import { useActiveMark, useRovingMarks } from '../utils/useRovingMarks'
import ChartDataTable from './internal/ChartDataTable.vue'
import ChartYAxis from './internal/ChartYAxis.vue'

const RADIUS_MIN = 5
const RADIUS_MAX = 16
const RADIUS_DEFAULT = 8
const HIT_RADIUS = 12

const props = defineProps<{ points: ChartPoint[]; ariaLabel: string; region?: string }>()
const emit = defineEmits<{ select: [id: string] }>()
const i18n = useI18n()
const uid = useId()

const width = CHART_MIN_WIDTH
const format = (value: number) => formatNumber(value, {}, { region: props.region })

const valid = computed(() =>
  (Array.isArray(props.points) ? props.points : [])
    .map((point, position) => ({ point, position }))
    .filter(({ point }) => isFiniteNumber(point.x) && isFiniteNumber(point.y)),
)
const empty = computed(() => valid.value.length === 0)
const yScale = computed(() =>
  axisScale(
    valid.value.map(({ point }) => point.y),
    CHART_TOP,
    CHART_BOTTOM,
  ),
)
const xTicks = computed(() => {
  const [low, high] = extent(valid.value.map(({ point }) => point.x))
  return niceTicks(low, high)
})
const xAt = computed(() => linearScale([xTicks.value[0], xTicks.value[xTicks.value.length - 1]], [CHART_MARGIN.left, width - CHART_MARGIN.right]))
const largest = computed(() => Math.max(0, ...valid.value.map(({ point }) => (isFiniteNumber(point.size) ? Math.max(0, point.size) : 0))))
const radiusOf = (size: number | undefined) =>
  isFiniteNumber(size) && largest.value > 0 ? RADIUS_MIN + Math.sqrt(Math.max(0, size) / largest.value) * (RADIUS_MAX - RADIUS_MIN) : RADIUS_DEFAULT

const dots = computed(() =>
  valid.value
    .map(({ point, position }) => ({
      id: point.id,
      label: point.label ?? point.id,
      x: xAt.value(point.x),
      y: yScale.value.y(point.y),
      radius: radiusOf(point.size),
      color: seriesColor(position, point.color),
      raw: point,
    }))
    .sort((a, b) => a.x - b.x || a.y - b.y),
)
const nameOf = (dot: (typeof dots.value)[number]) => `${dot.label}: ${format(dot.raw.x)}, ${format(dot.raw.y)}`
const roving = useRovingMarks(() => dots.value.map((dot) => dot.id))
const { active, release, onFocus, onKey } = useActiveMark(roving)
const current = computed(() => dots.value.find((dot) => dot.id === active.value) ?? null)
const tooltipItems = computed<ChartTooltipItem[]>(() =>
  current.value
    ? [
        { id: 'x', label: i18n.t('nebula.chart.xAxis'), value: format(current.value.raw.x), color: current.value.color },
        { id: 'y', label: i18n.t('nebula.chart.yAxis'), value: format(current.value.raw.y), color: current.value.color },
        ...(isFiniteNumber(current.value.raw.size)
          ? [{ id: 'size', label: i18n.t('nebula.chart.size'), value: format(current.value.raw.size), color: current.value.color }]
          : []),
      ]
    : [],
)

const choose = (id: string) => emit('select', id)
const table = computed(() => ({
  head: [i18n.t('nebula.chart.item'), i18n.t('nebula.chart.xAxis'), i18n.t('nebula.chart.yAxis'), i18n.t('nebula.chart.size')],
  rows: dots.value.map((dot) => ({
    head: dot.label,
    cells: [format(dot.raw.x), format(dot.raw.y), isFiniteNumber(dot.raw.size) ? format(dot.raw.size) : ''],
  })),
}))
const pick = (row: number) => choose(dots.value[row].id)
</script>

<template>
  <div class="chart" role="group" :aria-label="ariaLabel" :aria-describedby="`${uid}-hint`">
    <span :id="`${uid}-hint`" class="sr-only">{{ i18n.t('nebula.chart.hint') }}</span>
    <p v-if="empty" class="chart-empty">{{ i18n.t('nebula.chart.empty') }}</p>
    <div v-else class="chart-scroll" tabindex="-1">
      <div :ref="(element) => (roving.root.value = element as HTMLElement | null)" class="chart-plot" :style="{ minWidth: `${width}px` }">
        <svg class="chart-svg" :viewBox="`0 0 ${width} ${CHART_HEIGHT}`">
          <ChartYAxis :ticks="yScale.ticks" :y="yScale.y" :format="format" :width="width" />
          <text v-for="tick in xTicks" :key="`x${tick}`" class="chart-label n-num" text-anchor="middle" :x="xAt(tick)" :y="CHART_BOTTOM + LABEL_OFFSET">
            {{ format(tick) }}
          </text>
          <g v-for="dot in dots" :key="dot.id">
            <circle class="dot" :cx="dot.x" :cy="dot.y" :r="dot.radius" :style="{ fill: dot.color }" />
            <circle
              class="chart-mark"
              role="button"
              :data-mark="dot.id"
              :tabindex="roving.tabbable.value === dot.id ? 0 : -1"
              :aria-label="nameOf(dot)"
              :cx="dot.x"
              :cy="dot.y"
              :r="Math.max(dot.radius, HIT_RADIUS)"
              @focus="onFocus(dot.id)"
              @blur="release"
              @pointerenter="active = dot.id"
              @pointerleave="release"
              @click="choose(dot.id)"
              @keydown="onKey($event, () => choose(dot.id))"
            />
          </g>
        </svg>
        <div v-if="current" class="glass chart-tip" aria-hidden="true" :style="{ left: `${(current.x / width) * 100}%` }">
          <slot name="tooltip" :id="current.id" :items="tooltipItems">
            <strong>{{ current.label }}</strong>
            <span v-for="item in tooltipItems" :key="item.id" class="chart-tip-row"
              >{{ item.label }}<b class="n-num">{{ item.value }}</b></span
            >
          </slot>
        </div>
      </div>
    </div>
    <ChartDataTable v-if="!empty" pickable :caption="ariaLabel" :head="table.head" :rows="table.rows" @pick="pick" />
  </div>
</template>

<style scoped src="../styles/chart.css"></style>

<style scoped>
.chart-plot {
  position: relative;
}
.dot {
  stroke: var(--card);
  stroke-width: 1.5;
  pointer-events: none;
}
.chart-mark:focus-visible {
  stroke: var(--text);
  stroke-width: 3;
}
</style>
