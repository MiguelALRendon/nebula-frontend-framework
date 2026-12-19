<script setup lang="ts">
import { computed, useId } from 'vue'
import { isFiniteNumber } from '../utils/chartScale'
import { seriesColor } from '../utils/chartPalette'
import { formatList } from '../utils/chartFormat'
import { useI18n } from '../utils/i18n'
import { formatNumber } from '../utils/region'
import { useChartWarning } from '../utils/useChartWarning'
import ChartDataTable from '../components/internal/ChartDataTable.vue'

const props = withDefaults(
  defineProps<{ labels: string[]; a: number[]; b?: number[]; aName: string; bName?: string; height?: number; dataToggle?: boolean }>(),
  { dataToggle: false },
)
const i18n = useI18n()
const uid = useId()
const STAGGER_MS = 60
const PAIR_DELAY_MS = 40
const labelsList = computed(() => (Array.isArray(props.labels) ? props.labels : []))
const isValid = (value: unknown): value is number => isFiniteNumber(value) && value >= 0
const values = (list: number[] | undefined): number[] => labelsList.value.map((_, i) => (isValid(list?.[i]) ? list[i] : 0))
const invalidAt = (list: number[] | undefined): boolean => labelsList.value.some((_, i) => list?.[i] !== undefined && !isValid(list[i]))
useChartWarning(() => invalidAt(props.a) || invalidAt(props.b), 'nebula.chart.invalidValues')
const text = (list: number[] | undefined, shown: number[] | undefined, i: number): string =>
  list?.[i] !== undefined && !isValid(list[i]) ? i18n.t('nebula.chart.invalid') : formatNumber(shown?.[i] ?? 0)
const aValues = computed(() => values(props.a))
const bValues = computed(() => (props.b ? values(props.b) : undefined))
const max = computed(() => Math.max(0, ...aValues.value, ...(bValues.value ?? [])))
const share = (value: number): string => `${max.value > 0 && isFiniteNumber(value) ? (value / max.value) * 100 : 0}%`
const summary = computed(() =>
  labelsList.value
    .map(
      (label, i) => `${label}: ${props.aName} ${text(props.a, aValues.value, i)}${bValues.value ? `, ${props.bName} ${text(props.b, bValues.value, i)}` : ''}`,
    )
    .join('. '),
)
const table = computed(() => ({
  head: [i18n.t('nebula.chart.category'), props.aName, ...(bValues.value ? [props.bName ?? ''] : [])],
  rows: labelsList.value.map((label, i) => ({
    head: label,
    cells: [text(props.a, aValues.value, i), ...(bValues.value ? [text(props.b, bValues.value, i)] : [])],
  })),
}))
const chartLabel = computed(() =>
  i18n.t('nebula.chart.barLabel', { series: formatList(props.bName ? [props.aName, props.bName] : [props.aName], i18n.locale) }),
)
const frame = computed(() => (isFiniteNumber(props.height) && props.height > 0 ? `${props.height}px` : 'var(--chart-h)'))
</script>

<template>
  <div class="bar-chart">
    <div class="bars" :style="{ height: frame }" role="img" :aria-describedby="`${uid}-summary`" :aria-label="chartLabel">
      <span :id="`${uid}-summary`" class="sr-only">{{ summary }}</span>
      <div v-for="(l, i) in labelsList" :key="l + i" class="col">
        <div class="pair">
          <span
            class="bar a"
            :style="{ height: share(aValues[i]), animationDelay: i * STAGGER_MS + 'ms', '--c': seriesColor(0) }"
            :title="`${aName}: ${text(props.a, aValues, i)}`"
          />
          <span
            v-if="bValues"
            class="bar b"
            :style="{ height: share(bValues[i]), animationDelay: i * STAGGER_MS + PAIR_DELAY_MS + 'ms', '--c': seriesColor(1) }"
            :title="`${bName}: ${text(props.b, bValues, i)}`"
          />
        </div>
        <span class="l">{{ l }}</span>
      </div>
    </div>
    <ChartDataTable v-if="dataToggle && labelsList.length" toggle :caption="chartLabel" :head="table.head" :rows="table.rows" />
  </div>
</template>

<style scoped>
.bar-chart {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  width: 100%;
  min-width: 0;
}
.bars {
  display: flex;
  width: 100%;
  gap: var(--sp-3);
  align-items: stretch;
}
.col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-2);
  min-width: 0;
}
.pair {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: var(--sp-1);
}
.bar {
  flex: 1;
  max-width: calc(var(--sp-5) + var(--sp-1) / 2);
  border-radius: var(--r-sm) var(--r-sm) calc(var(--r-sm) / 2) calc(var(--r-sm) / 2);
  background: linear-gradient(180deg, color-mix(in srgb, var(--c) 70%, var(--card)), var(--c));
  transform-origin: bottom;
  animation: grow-y var(--dur-grow) var(--ease-spring) both;
  transition: filter var(--dur);
}
.bar:hover {
  filter: brightness(1.1);
}
.l {
  font-size: var(--fs-xs);
  color: var(--text-3);
  font-weight: var(--fw-strong);
  max-width: 100%;
  overflow-wrap: anywhere;
}
</style>
