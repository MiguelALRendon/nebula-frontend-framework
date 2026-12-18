<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../utils/i18n'
import { resolveThresholds } from '../utils/chartThresholds'
import { finiteOr } from '../utils/chartScale'
import type { ChartThreshold } from '../utils/chartTypes'
import { formatNumber } from '../utils/region'
import ChartDataTable from './internal/ChartDataTable.vue'
import ChartThresholdList from './internal/ChartThresholdList.vue'

const props = withDefaults(defineProps<{ value: number; target: number; ranges?: ChartThreshold[]; label: string; region?: string }>(), {
  ranges: () => [],
})
const i18n = useI18n()

const current = computed(() => finiteOr(props.value, 0))
const goal = computed(() => finiteOr(props.target, 0))
const upper = computed(() => Math.max(current.value, goal.value, 0, ...props.ranges.map((range) => finiteOr(range.upTo, 0))))
const lower = computed(() => Math.min(current.value, goal.value, 0))
const percent = (value: number) =>
  upper.value > lower.value ? ((Math.min(upper.value, Math.max(lower.value, value)) - lower.value) / (upper.value - lower.value)) * 100 : 0
const format = (value: number) => formatNumber(value, {}, { region: props.region })

const bands = computed(() =>
  resolveThresholds(props.ranges, lower.value, upper.value).map((item) => ({
    ...item,
    left: percent(item.from),
    size: percent(item.to) - percent(item.from),
    key: `${item.label}:${item.upTo}`,
  })),
)
const summary = computed(() => `${props.label}: ${i18n.t('nebula.chart.bullet', { value: format(current.value), target: format(goal.value) })}`)
const table = computed(() => ({
  head: [i18n.t('nebula.chart.range'), i18n.t('nebula.chart.value')],
  rows: [
    { head: props.label, cells: [format(current.value)] },
    { head: i18n.t('nebula.chart.target'), cells: [format(goal.value)] },
    ...bands.value.map((band) => ({ head: band.label, cells: [`${format(band.from)} - ${format(band.to)}`] })),
  ],
}))
</script>

<template>
  <div class="chart bullet">
    <div class="line" role="img" :aria-label="summary">
      <span class="name" aria-hidden="true">{{ label }}</span>
      <span class="scale" aria-hidden="true">
        <i v-for="band in bands" :key="band.key" class="band" :style="{ left: `${band.left}%`, width: `${band.size}%`, background: band.color }" />
        <i class="reading" :style="{ width: `${percent(current)}%` }" />
        <i class="goal" :style="{ left: `${percent(goal)}%` }" />
      </span>
      <b class="figure n-num" aria-hidden="true">{{ format(current) }}</b>
    </div>
    <ChartThresholdList v-if="bands.length" :items="bands" :format="format" />
    <ChartDataTable :caption="label" :head="table.head" :rows="table.rows" />
  </div>
</template>

<style scoped src="../styles/chart.css"></style>

<style scoped>
.line {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 3fr) auto;
  align-items: center;
  gap: var(--sp-3);
  min-height: var(--tap);
}
.name {
  min-width: 0;
}
.scale {
  position: relative;
  display: block;
  height: var(--sp-5);
  border-radius: var(--r-sm);
  background: var(--card-sunken);
  overflow: hidden;
}
.band {
  position: absolute;
  inset-block: 0;
}
.reading {
  position: absolute;
  inset-block: 35% 35%;
  inset-inline-start: 0;
  border: 1px solid var(--card);
  background: var(--text);
}
.goal {
  position: absolute;
  inset-block: 15% 15%;
  width: var(--sp-1);
  margin-inline-start: calc(var(--sp-1) / -2);
  border: 1px solid var(--card);
  background: var(--text);
}
.figure {
  font-weight: var(--fw-strong);
}
</style>
