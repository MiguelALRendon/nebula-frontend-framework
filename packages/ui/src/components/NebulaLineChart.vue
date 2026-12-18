<script setup lang="ts">
import { computed } from 'vue'
import { axisScale, CHART_BOTTOM, CHART_TOP, isFiniteNumber, polylineRuns } from '../utils/chartScale'
import { seriesColor } from '../utils/chartPalette'
import type { ChartSeries, ChartTooltipItem } from '../utils/chartTypes'
import { formatNumber } from '../utils/region'
import ChartCursorPlot from './internal/ChartCursorPlot.vue'
import ChartYAxis from './internal/ChartYAxis.vue'

const POINT_RADIUS = 4

const props = withDefaults(defineProps<{ categories: string[]; series: ChartSeries[]; hiddenIds?: string[]; ariaLabel: string; region?: string }>(), {
  hiddenIds: () => [],
})
const emit = defineEmits<{ cursor: [index: number | null] }>()

const visible = computed(() => props.series.map((entry, position) => ({ entry, position })).filter(({ entry }) => !props.hiddenIds.includes(entry.id)))
const valuesOf = (side: 'primary' | 'secondary') =>
  visible.value.filter(({ entry }) => (entry.axis ?? 'primary') === side).flatMap(({ entry }) => entry.values.filter(isFiniteNumber))
const primary = computed(() => axisScale(valuesOf('primary'), CHART_TOP, CHART_BOTTOM))
const secondary = computed(() => axisScale(valuesOf('secondary'), CHART_TOP, CHART_BOTTOM))
const hasSecondary = computed(() => visible.value.some(({ entry }) => entry.axis === 'secondary'))
const hasPrimary = computed(() => visible.value.some(({ entry }) => (entry.axis ?? 'primary') === 'primary'))
const empty = computed(() => props.categories.length === 0 || visible.value.length === 0)

const scaleOf = (side: ChartSeries['axis']) => (side === 'secondary' ? secondary.value : primary.value)
const format = (value: number) => formatNumber(value, {}, { region: props.region })

const linesAt = (xAt: (index: number) => number) =>
  visible.value.map(({ entry, position }) => {
    const scale = scaleOf(entry.axis)
    const dots = props.categories.flatMap((_, index) =>
      isFiniteNumber(entry.values[index])
        ? [{ index, x: xAt(index), y: scale.y(entry.values[index]), color: seriesColor(position, entry.pointColors?.[index] ?? entry.color) }]
        : [],
    )
    const runs = polylineRuns(props.categories.map((_, index) => dots.find((dot) => dot.index === index)))
    return { id: entry.id, color: seriesColor(position, entry.color), runs, dots }
  })

const itemsAt = (index: number): ChartTooltipItem[] =>
  visible.value.map(({ entry, position }) => ({
    id: entry.id,
    label: entry.label,
    value: isFiniteNumber(entry.values[index]) ? format(entry.values[index]) : '',
    color: seriesColor(position, entry.pointColors?.[index] ?? entry.color),
  }))
</script>

<template>
  <ChartCursorPlot :categories="categories" :empty="empty" :ariaLabel="ariaLabel" :items-at="itemsAt" @cursor="emit('cursor', $event)">
    <template #axes="{ width }">
      <ChartYAxis v-if="hasPrimary" :ticks="primary.ticks" :y="primary.y" :format="format" :width="width" />
      <ChartYAxis v-if="hasSecondary" side="secondary" :ticks="secondary.ticks" :y="secondary.y" :format="format" :width="width" />
    </template>
    <template #series="{ xAt }">
      <g v-for="line in linesAt(xAt)" :key="line.id" class="series">
        <polyline v-for="(run, at) in line.runs" :key="at" class="line" fill="none" :points="run" :style="{ stroke: line.color }" />
        <circle v-for="dot in line.dots" :key="dot.index" class="dot" :cx="dot.x" :cy="dot.y" :r="POINT_RADIUS" :style="{ fill: dot.color }" />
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
</style>
