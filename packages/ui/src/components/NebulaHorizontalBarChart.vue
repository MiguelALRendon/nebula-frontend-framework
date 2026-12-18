<script setup lang="ts">
import { computed, useId } from 'vue'
import { useI18n } from '../utils/i18n'
import { isFiniteNumber } from '../utils/chartScale'
import { seriesColor } from '../utils/chartPalette'
import type { ChartItem } from '../utils/chartTypes'
import { formatNumber } from '../utils/region'
import { useRovingMarks } from '../utils/useRovingMarks'
import ChartDataTable from './internal/ChartDataTable.vue'

const props = withDefaults(defineProps<{ items: ChartItem[]; sort?: 'none' | 'asc' | 'desc'; ariaLabel: string; region?: string }>(), { sort: 'none' })
const emit = defineEmits<{ select: [id: string] }>()
const i18n = useI18n()
const uid = useId()

const rows = computed(() => {
  const entries = props.items
    .map((item, position) => ({ item, position, value: isFiniteNumber(item.value) ? Math.max(0, item.value) : 0 }))
    .map((row) => ({ ...row, color: seriesColor(row.position, row.item.color) }))
  if (props.sort === 'none') return entries
  const direction = props.sort === 'asc' ? 1 : -1
  return [...entries].sort((a, b) => (a.value - b.value) * direction || a.position - b.position)
})
const largest = computed(() => Math.max(0, ...rows.value.map((row) => row.value)))
const share = (value: number) => (largest.value > 0 ? (value / largest.value) * 100 : 0)
const format = (value: number) => formatNumber(value, {}, { region: props.region })
const roving = useRovingMarks(() => rows.value.map((row) => row.item.id))
const table = computed(() => ({
  head: [i18n.t('nebula.chart.item'), i18n.t('nebula.chart.value')],
  rows: rows.value.map((row) => ({ head: row.item.label, cells: [format(row.value)] })),
}))
</script>

<template>
  <div class="chart" role="group" :aria-label="ariaLabel" :aria-describedby="`${uid}-hint`">
    <span :id="`${uid}-hint`" class="sr-only">{{ i18n.t('nebula.chart.hint') }}</span>
    <p v-if="rows.length === 0" class="chart-empty">{{ i18n.t('nebula.chart.empty') }}</p>
    <div v-else :ref="(element) => (roving.root.value = element as HTMLElement | null)" class="rows">
      <button
        v-for="row in rows"
        :key="row.item.id"
        type="button"
        class="row chart-row"
        :data-mark="row.item.id"
        :tabindex="roving.tabbable.value === row.item.id ? 0 : -1"
        @focus="roving.onFocus(row.item.id)"
        @keydown="roving.onKeydown"
        @click="emit('select', row.item.id)"
      >
        <span class="label">{{ row.item.label }}</span>
        <span class="track" aria-hidden="true"><span class="fill" :style="{ width: `${share(row.value)}%`, background: row.color }" /></span>
        <span class="value n-num">{{ format(row.value) }}</span>
      </button>
    </div>
    <ChartDataTable v-if="rows.length" :caption="ariaLabel" :head="table.head" :rows="table.rows" />
  </div>
</template>

<style scoped src="../styles/chart.css"></style>

<style scoped>
.rows {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
}
.row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) auto;
  align-items: center;
  gap: var(--sp-3);
  min-height: max(var(--tap), calc(var(--h-row) * 0.75));
  padding: var(--sp-1) var(--sp-2);
}
.label {
  min-width: 0;
  overflow-wrap: anywhere;
}
.track {
  display: block;
  height: var(--sp-3);
  border-radius: var(--r-pill);
  background: var(--card-sunken);
  overflow: hidden;
}
.fill {
  display: block;
  height: 100%;
  border-radius: var(--r-pill);
  transition: width var(--dur-organic) var(--ease-out);
}
.value {
  min-width: var(--sp-8);
  font-weight: var(--fw-strong);
}
</style>
