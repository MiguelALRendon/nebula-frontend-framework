<script setup lang="ts">
import { computed } from 'vue'
import { axisScale, CHART_BOTTOM, CHART_TOP, isFiniteNumber, polylineRuns } from '../utils/chartScale'
import { seriesColor } from '../utils/chartPalette'
import type { ChartSeries, ChartTooltipItem } from '../utils/chartTypes'
import { formatNumber } from '../utils/region'
import ChartCursorPlot from './internal/ChartCursorPlot.vue'
import ChartYAxis from './internal/ChartYAxis.vue'

const BAR_SHARE = 0.7
const POINT_RADIUS = 4

const props = withDefaults(
  defineProps<{ categories: string[]; bars: ChartSeries[]; line: ChartSeries; hiddenIds?: string[]; ariaLabel: string; region?: string }>(),
  {
    hiddenIds: () => [],
  },
)
const emit = defineEmits<{ cursor: [index: number | null] }>()

const visibleBars = computed(() => props.bars.map((entry, position) => ({ entry, position })).filter(({ entry }) => !props.hiddenIds.includes(entry.id)))
const lineShown = computed(() => !props.hiddenIds.includes(props.line.id))
const barAxis = computed(() =>
  axisScale(
    visibleBars.value.flatMap(({ entry }) => entry.values.filter(isFiniteNumber)),
    CHART_TOP,
    CHART_BOTTOM,
    true,
  ),
)
const lineAxis = computed(() => axisScale(lineShown.value ? props.line.values.filter(isFiniteNumber) : [], CHART_TOP, CHART_BOTTOM))
const empty = computed(() => props.categories.length === 0 || (visibleBars.value.length === 0 && !lineShown.value))

const format = (value: number) => formatNumber(value, {}, { region: props.region })
const lineColor = computed(() => seriesColor(props.bars.length, props.line.color))
const lineValue = (index: number) => props.line.values[index]
const lineItemColor = (index: number) => seriesColor(props.bars.length, props.line.pointColors?.[index] ?? props.line.color)

function barsAt(zone: number, xAt: (index: number) => number) {
  const slot = (zone * BAR_SHARE) / Math.max(1, visibleBars.value.length)
  const zero = barAxis.value.y(0)
  return visibleBars.value.flatMap(({ entry, position }, at) =>
    props.categories.flatMap((_, index) => {
      const value = entry.values[index]
      if (!isFiniteNumber(value)) return []
      const y = barAxis.value.y(value)
      return [
        {
          key: `${entry.id}:${index}`,
          x: xAt(index) - (zone * BAR_SHARE) / 2 + at * slot,
          y: Math.min(y, zero),
          width: slot,
          height: Math.abs(zero - y),
          color: seriesColor(position, entry.pointColors?.[index] ?? entry.color),
        },
      ]
    }),
  )
}
const dotsAt = (xAt: (index: number) => number) =>
  lineShown.value
    ? props.categories.flatMap((_, index) =>
        isFiniteNumber(lineValue(index)) ? [{ index, x: xAt(index), y: lineAxis.value.y(lineValue(index)), color: lineItemColor(index) }] : [],
      )
    : []

function itemsAt(index: number): ChartTooltipItem[] {
  const bar = visibleBars.value.map(({ entry, position }) => ({
    id: entry.id,
    label: entry.label,
    value: isFiniteNumber(entry.values[index]) ? format(entry.values[index]) : '',
    color: seriesColor(position, entry.pointColors?.[index] ?? entry.color),
  }))
  const own = lineShown.value
    ? [{ id: props.line.id, label: props.line.label, value: isFiniteNumber(lineValue(index)) ? format(lineValue(index)) : '', color: lineItemColor(index) }]
    : []
  return [...bar, ...own]
}
const runsOf = (dots: { index: number; x: number; y: number }[]) => polylineRuns(props.categories.map((_, index) => dots.find((dot) => dot.index === index)))
</script>

<template>
  <ChartCursorPlot :categories="categories" :empty="empty" :ariaLabel="ariaLabel" :items-at="itemsAt" @cursor="emit('cursor', $event)">
    <template #axes="{ width }">
      <ChartYAxis :ticks="barAxis.ticks" :y="barAxis.y" :format="format" :width="width" />
      <ChartYAxis v-if="lineShown" side="secondary" :ticks="lineAxis.ticks" :y="lineAxis.y" :format="format" :width="width" />
    </template>
    <template #series="{ zone, xAt }">
      <rect
        v-for="bar in barsAt(zone, xAt)"
        :key="bar.key"
        class="bar"
        :x="bar.x"
        :y="bar.y"
        :width="bar.width"
        :height="bar.height"
        :style="{ fill: bar.color }"
      />
      <g v-if="lineShown" class="series">
        <polyline v-for="(run, at) in runsOf(dotsAt(xAt))" :key="at" class="line" fill="none" :points="run" :style="{ stroke: lineColor }" />
        <circle v-for="dot in dotsAt(xAt)" :key="dot.index" class="dot" :cx="dot.x" :cy="dot.y" :r="POINT_RADIUS" :style="{ fill: dot.color }" />
      </g>
    </template>
    <template v-if="$slots.tooltip" #tooltip="slotProps">
      <slot name="tooltip" v-bind="slotProps" />
    </template>
  </ChartCursorPlot>
</template>

<style scoped>
.line {
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.dot {
  stroke: var(--card);
  stroke-width: 1.5;
}
.bar {
  stroke: var(--card);
  stroke-width: 1;
}
</style>
