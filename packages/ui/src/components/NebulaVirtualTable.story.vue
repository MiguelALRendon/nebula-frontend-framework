<script setup lang="ts">
import { ref } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaVirtualTable from './NebulaVirtualTable.vue'
import { formatMoney } from '../utils/region'
import type { TableColumn, TableSort } from '../utils/table'

const columns: TableColumn[] = [
  { key: 'id', label: 'Folio', sortable: true, numeric: true },
  { key: 'client', label: 'Cliente', sortable: true },
  { key: 'status', label: 'Estado' },
  { key: 'amount', label: 'Importe', sortable: true, numeric: true, format: (value) => (typeof value === 'number' ? formatMoney(value) : '') },
]
const names = ['Atlas', 'Boreal', 'Cénit', 'Delta', 'Eco', 'Faro', 'Gema', 'Halo']
const states = ['Pagado', 'Pendiente', 'Vencido']
const make = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    client: `${names[index % names.length]} ${Math.floor(index / names.length) + 1}`,
    status: states[index % states.length],
    amount: ((index * 37) % 9000) + (index % 100) / 100 - (index % 11 === 0 ? 5000 : 0),
  }))

const hostile = [
  { id: 1, client: 'Cliente con un nombre larguísimo ' + 'y'.repeat(160), status: '<b>negrita</b>', amount: NaN },
  { id: 1, client: '<img src=x onerror=alert(1)>', status: null, amount: Infinity },
  { id: 3, client: '', status: undefined, amount: -1234.5 },
  { id: 4, client: 'Ñandú', status: 'Pagado', amount: 0 },
]

const cases = [
  { id: 'vacio', size: 0, label: 'Facturas' },
  { id: 'diez-mil', size: 10_000, label: 'Facturas' },
  { id: 'ordenada', size: 10_000, label: 'Facturas', sorted: true },
  { id: 'ingles', size: 40, label: 'Invoices', locale: 'en' },
  { id: 'extremo', size: -1, label: 'Facturas con datos extremos' },
  { id: 'muchas', size: 100_000, label: 'Facturas' },
] as const

const loaded = new Map<string, Record<string, unknown>[]>()
function rowsOf(item: (typeof cases)[number]): Record<string, unknown>[] {
  if (!loaded.has(item.id)) loaded.set(item.id, item.size < 0 ? hostile : make(item.size))
  return loaded.get(item.id)!
}

const sorts = ref<Record<string, TableSort | null>>(
  Object.fromEntries(cases.map((item) => [item.id, 'sorted' in item ? { key: 'amount', dir: 'desc' } : null])),
)
const log = ref('')
</script>

<template>
  <Story id="nebulavirtualtable" title="NebulaVirtualTable">
    <Variant v-for="item in cases" :id="`nebulavirtualtable-${item.id}`" :key="item.id" :title="item.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="'locale' in item ? item.locale : 'es'" />
        <NebulaVirtualTable
          v-model:sort="sorts[item.id]"
          :columns="columns"
          :rows="rowsOf(item)"
          row-key="id"
          :ariaLabel="item.label"
          :height="360"
          @row-click="log = String($event.id)"
        />
        <output class="log" data-testid="log">{{ log }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 56rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.log {
  display: block;
  min-height: var(--sp-5);
  color: var(--text-2);
  font-size: var(--fs-xs);
}
</style>
