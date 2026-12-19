<script setup lang="ts">
import { ref } from 'vue'
import NebulaEditableLineGrid from './NebulaEditableLineGrid.vue'
import NebulaProvider from './NebulaProvider.vue'
import type { LineColumn, LineRow } from '../utils/lineGrid'

const columns: LineColumn[] = [
  { key: 'item', label: 'Concepto', required: true },
  {
    key: 'unit',
    label: 'Unidad',
    type: 'select',
    options: [
      { value: 'pz', label: 'Pieza' },
      { value: 'kg', label: 'Kilo' },
      { value: 'h', label: 'Hora' },
    ],
    required: true,
  },
  { key: 'qty', label: 'Cantidad', type: 'number', required: true, total: true },
  { key: 'price', label: 'Precio', type: 'number', required: true, format: 'money' },
  { key: 'sub', label: 'Subtotal', compute: (row) => (Number(row.qty) || 0) * (Number(row.price) || 0), total: true, format: 'money' },
]
const lines = (): LineRow[] => [
  { id: 1, item: 'Tornillo hexagonal', unit: 'pz', qty: 120, price: 2.5 },
  { id: 2, item: 'Pintura blanca', unit: 'kg', qty: 8, price: 145 },
  { id: 3, item: 'Instalación', unit: 'h', qty: 6, price: 320 },
]
const broken = (): LineRow[] => [
  { id: 1, item: '', unit: 'pz', qty: 2, price: 10 },
  { id: 2, item: 'Cable', unit: 'zeta', qty: -3, price: null },
  { id: 3, item: 'Taladro', unit: 'pz', qty: NaN, price: 99 },
]
const hostile = (): LineRow[] => [
  { id: 1, item: 'Concepto larguísimo ' + 'y'.repeat(160), unit: 'pz', qty: 1, price: 1 },
  { id: 1, item: '<img src=x onerror=alert(1)>', unit: 'kg', qty: Infinity, price: 'abc' },
  { id: 3, item: null, unit: undefined, qty: undefined, price: undefined },
]
const many = (): LineRow[] =>
  Array.from({ length: 40 }, (_, index) => ({ id: index + 1, item: `Concepto ${index + 1}`, unit: 'pz', qty: index + 1, price: 10 }))

const cases = [
  { id: 'vacio', rows: [] as LineRow[] },
  { id: 'con-datos', rows: lines() },
  { id: 'errores', rows: broken() },
  { id: 'ingles', rows: lines(), locale: 'en' },
  { id: 'extremo', rows: hostile() },
  { id: 'muchas', rows: many() },
] as const

const data = ref<Record<string, LineRow[]>>(Object.fromEntries(cases.map((item) => [item.id, item.rows])))
let next = 100
const newRow = (): LineRow => ({ id: ++next, item: '', unit: 'pz', qty: 1, price: 0 })
</script>

<template>
  <Story id="nebulaeditablelinegrid" title="NebulaEditableLineGrid">
    <Variant v-for="item in cases" :id="`nebulaeditablelinegrid-${item.id}`" :key="item.id" :title="item.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="'locale' in item ? item.locale : 'es'" />
        <NebulaEditableLineGrid v-model="data[item.id]" row-key="id" :columns="columns" :new-row="newRow" ariaLabel="Líneas de la factura" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 64rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
