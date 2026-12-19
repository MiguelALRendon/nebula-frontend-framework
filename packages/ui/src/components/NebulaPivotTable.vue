<script setup lang="ts">
import { computed, watch } from 'vue'
import NebulaTable from './NebulaTable.vue'
import { useI18n } from '../utils/i18n'
import { formatAmount } from '../utils/amount'
import { buildPivot, type PivotAggregate } from '../utils/pivot'
import type { TableColumn } from '../utils/table'

export type PivotErrorReason = 'too-many-columns' | 'overflow'

const props = withDefaults(
  defineProps<{
    rows: Record<string, unknown>[]
    rowFields: string[]
    colFields: string[]
    valueField: string
    aggregate?: PivotAggregate
    valueFormat?: 'number' | 'money'
    fieldLabels?: Record<string, string>
    ariaLabel?: string
    region?: string
  }>(),
  { aggregate: 'sum', valueFormat: 'number' },
)
const emit = defineEmits<{ error: [reason: PivotErrorReason] }>()

const i18n = useI18n()

const pivot = computed(() =>
  buildPivot(props.rows, { rowFields: props.rowFields, colFields: props.colFields, valueField: props.valueField, aggregate: props.aggregate }),
)
const money = computed(() => props.valueFormat === 'money' && props.aggregate !== 'count')

const named = (values: string[]) => values.map((value) => value || i18n.t('nebula.pivottable.blank'))

function show(value: unknown): string {
  if (typeof value !== 'number') return ''
  return formatAmount(value, money.value, props.region)
}

const columns = computed<TableColumn[]>(() => [
  ...props.rowFields.map((field, index) => ({ key: `r${index}`, label: props.fieldLabels?.[field] ?? field })),
  ...pivot.value.colHeads.map((head, index) => ({ key: `c${index}`, label: named(head.values).join(' / '), numeric: true, format: show })),
  { key: 'total', label: i18n.t('nebula.pivottable.total'), numeric: true, format: show },
])
const tableRows = computed(() =>
  pivot.value.rowHeads.map((head, index) => ({
    id: `p${index}`,
    ...Object.fromEntries(named(head.values).map((value, field) => [`r${field}`, value])),
    ...Object.fromEntries(pivot.value.cells[index].map((value, col) => [`c${col}`, value])),
    total: pivot.value.rowTotals[index],
  })),
)
const totals = computed(() =>
  pivot.value.rowHeads.length === 0
    ? {}
    : { ...Object.fromEntries(pivot.value.colTotals.map((value, col) => [`c${col}`, value])), total: pivot.value.grandTotal },
)

const overflowed = computed(() =>
  [...pivot.value.cells.flat(), ...pivot.value.rowTotals, ...pivot.value.colTotals, pivot.value.grandTotal].some(
    (value) => typeof value === 'number' && !Number.isFinite(value),
  ),
)

watch(
  overflowed,
  (overflow) => {
    if (overflow) emit('error', 'overflow')
  },
  { immediate: true },
)

watch(
  () => pivot.value.truncated,
  (truncated) => {
    if (truncated) emit('error', 'too-many-columns')
  },
  { immediate: true },
)
</script>

<template>
  <NebulaTable
    class="n-pivot"
    row-key="id"
    :columns="columns"
    :rows="tableRows"
    :totals="totals"
    :ariaLabel="ariaLabel || i18n.t('nebula.pivottable.label')"
    :region="region"
    :compact-sort="false"
  />
</template>
