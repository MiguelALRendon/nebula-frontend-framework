<script setup lang="ts">
import { ref } from 'vue'
import NebulaPivotTable from './NebulaPivotTable.vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaSelect from './NebulaSelect.vue'
import type { PivotAggregate } from '../utils/pivot'

const regions = ['Norte', 'Sur', 'Este', 'Oeste']
const months = ['Enero', 'Febrero', 'Marzo']
const sales = Array.from({ length: 48 }, (_, index) => ({
  year: 2026 + (index % 2),
  month: months[index % 3],
  region: regions[index % 4],
  amount: ((index * 53) % 900) + 100 - (index % 13 === 0 ? 400 : 0),
}))
const hostile = [
  { year: 2026, month: '<b>x</b>', region: 'Región con un nombre larguísimo ' + 'y'.repeat(140), amount: NaN },
  { year: null, month: undefined, region: '', amount: 'abc' },
  { year: 2026, month: 'Enero', region: 'Norte', amount: Infinity },
  { year: 2026, month: 'Enero', region: 'Norte', amount: -12.5 },
]

const cases = [
  { id: 'vacio', rows: [] as Record<string, unknown>[], cols: ['month'], aggregate: 'sum' },
  { id: 'suma', rows: sales, cols: ['month'], aggregate: 'sum' },
  { id: 'promedio', rows: sales, cols: ['month'], aggregate: 'avg' },
  { id: 'varias-columnas', rows: sales, cols: ['year', 'month'], aggregate: 'sum' },
  { id: 'ingles', rows: sales, cols: ['month'], aggregate: 'sum', locale: 'en' },
  { id: 'extremo', rows: hostile, cols: ['month'], aggregate: 'max' },
] as const

const aggregates = ref<Record<string, string>>(Object.fromEntries(cases.map((item) => [item.id, item.aggregate])))
const options = [
  { value: 'sum', label: 'Suma' },
  { value: 'count', label: 'Conteo' },
  { value: 'avg', label: 'Promedio' },
  { value: 'min', label: 'Mínimo' },
  { value: 'max', label: 'Máximo' },
]
</script>

<template>
  <Story id="nebulapivottable" title="NebulaPivotTable">
    <Variant v-for="item in cases" :id="`nebulapivottable-${item.id}`" :key="item.id" :title="item.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="'locale' in item ? item.locale : 'es'" />
        <NebulaSelect v-model="aggregates[item.id]" :options="options" label="Operación" class="picker" />
        <NebulaPivotTable
          :rows="item.rows as Record<string, unknown>[]"
          :row-fields="['region']"
          :col-fields="[...item.cols]"
          value-field="amount"
          :aggregate="aggregates[item.id] as PivotAggregate"
          value-format="money"
          :field-labels="{ region: 'Región' }"
          ariaLabel="Ventas por región"
        />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  width: min(100vw, 56rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.picker {
  max-width: 16rem;
}
</style>
