<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../utils/i18n'
import { activeThreshold, resolveThresholds } from '../utils/chartThresholds'
import { finiteOr, isFiniteNumber } from '../utils/chartScale'
import type { ChartThreshold } from '../utils/chartTypes'
import { clamp } from '../utils/number'
import { formatNumber } from '../utils/region'
import ChartDataTable from './internal/ChartDataTable.vue'
import ChartThresholdList from './internal/ChartThresholdList.vue'

const GAUGE_WIDTH = 240
const GAUGE_HEIGHT = 136
const GAUGE_RADIUS = 100
const GAUGE_THICKNESS = 22
const TARGET_OVERSHOOT = 8
const CENTER_X = GAUGE_WIDTH / 2
const CENTER_Y = 124

const props = withDefaults(
  defineProps<{ value: number; min?: number; max?: number; target?: number; thresholds?: ChartThreshold[]; ariaLabel: string; region?: string }>(),
  { min: 0, max: 100, thresholds: () => [] },
)
const i18n = useI18n()

const low = computed(() => finiteOr(props.min, 0))
const high = computed(() => Math.max(low.value, finiteOr(props.max, 100)))
const span = computed(() => high.value - low.value)
const shown = computed(() => clamp(finiteOr(props.value, low.value), low.value, high.value))
const fraction = (value: number) => (span.value > 0 ? (value - low.value) / span.value : 0)
const format = (value: number) => formatNumber(value, {}, { region: props.region })

const point = (t: number, radius: number) => ({
  x: CENTER_X - radius * Math.cos(t * Math.PI),
  y: CENTER_Y - radius * Math.sin(t * Math.PI),
})
const arc = (from: number, to: number) => {
  const start = point(from, GAUGE_RADIUS)
  const end = point(to, GAUGE_RADIUS)
  return `M${start.x},${start.y} A${GAUGE_RADIUS},${GAUGE_RADIUS} 0 0 1 ${end.x},${end.y}`
}

const resolved = computed(() => resolveThresholds(props.thresholds, low.value, high.value))
const segments = computed(() =>
  resolved.value
    .map((item) => ({ ...item, d: arc(fraction(item.from), fraction(item.to)), key: `${item.label}:${item.upTo}` }))
    .filter((item) => item.to > item.from),
)
const active = computed(() => activeThreshold(resolved.value, shown.value))
const needle = computed(() => ({
  from: point(fraction(shown.value), GAUGE_RADIUS - GAUGE_THICKNESS),
  to: point(fraction(shown.value), GAUGE_RADIUS + GAUGE_THICKNESS / 2),
}))
const hasTarget = computed(() => isFiniteNumber(props.target))
const mark = computed(() => {
  const t = fraction(clamp(props.target ?? low.value, low.value, high.value))
  return { from: point(t, GAUGE_RADIUS - GAUGE_THICKNESS / 2), to: point(t, GAUGE_RADIUS + GAUGE_THICKNESS / 2 + TARGET_OVERSHOOT) }
})

const summary = computed(() => {
  const params = { value: format(shown.value), min: format(low.value), max: format(high.value) }
  return hasTarget.value ? i18n.t('nebula.chart.gaugeTarget', { ...params, target: format(props.target as number) }) : i18n.t('nebula.chart.gauge', params)
})
const table = computed(() => ({
  head: [i18n.t('nebula.chart.threshold'), i18n.t('nebula.chart.range')],
  rows: resolved.value.map((item) => ({ head: item.label, cells: [`${format(item.from)} - ${format(item.to)}`] })),
}))
</script>

<template>
  <div class="chart gauge">
    <div class="face" role="img" :aria-label="`${ariaLabel}: ${summary}`">
      <svg class="chart-svg" :viewBox="`0 0 ${GAUGE_WIDTH} ${GAUGE_HEIGHT}`" aria-hidden="true">
        <path class="track" :d="arc(0, 1)" :stroke-width="GAUGE_THICKNESS" fill="none" />
        <path
          v-for="segment in segments"
          :key="segment.key"
          class="segment"
          fill="none"
          :d="segment.d"
          :stroke-width="GAUGE_THICKNESS"
          :style="{ stroke: segment.color }"
        />
        <line v-if="hasTarget" class="target" :x1="mark.from.x" :y1="mark.from.y" :x2="mark.to.x" :y2="mark.to.y" />
        <line class="needle" :x1="needle.from.x" :y1="needle.from.y" :x2="needle.to.x" :y2="needle.to.y" />
      </svg>
      <div class="center" aria-hidden="true">
        <slot name="center" :value="shown"
          ><strong class="reading n-num">{{ format(shown) }}</strong></slot
        >
      </div>
    </div>
    <ChartThresholdList v-if="resolved.length" centered :items="resolved" :format="format" :active="active" />
    <p v-if="hasTarget" class="goal" aria-hidden="true">
      {{ i18n.t('nebula.chart.target') }} <b class="n-num">{{ format(target as number) }}</b>
    </p>
    <ChartDataTable v-if="resolved.length" :caption="ariaLabel" :head="table.head" :rows="table.rows" />
  </div>
</template>

<style scoped src="../styles/chart.css"></style>

<style scoped>
.gauge {
  align-items: center;
}
.face {
  position: relative;
  width: 100%;
  max-width: calc(var(--h-row) * 6);
}
.track {
  stroke: var(--card-sunken);
}
.segment {
  stroke-linecap: butt;
}
.target {
  stroke: var(--text);
  stroke-width: 3;
}
.needle {
  stroke: var(--text);
  stroke-width: 4;
  stroke-linecap: round;
}
.center {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
}
.reading {
  font-family: var(--font-display);
  font-size: var(--fs-xl);
  font-weight: var(--fw-heavy);
}
.goal {
  margin: 0;
  color: var(--text-2);
}
</style>
