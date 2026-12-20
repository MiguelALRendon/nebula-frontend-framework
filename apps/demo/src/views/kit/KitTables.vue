<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  NebulaBadge,
  NebulaButton,
  NebulaCard,
  NebulaSelect,
  NebulaTable,
  NebulaVirtualTable,
  NebulaPivotTable,
  NebulaEditableLineGrid,
  NebulaPagination,
  NebulaTableToolbar,
  NebulaColumnChooser,
  NebulaFilterChips,
  NebulaQueryBuilder,
  applyDensity,
  density,
  formatMoney,
  notify,
  type ColumnChoice,
  type DensityMode,
  type FilterChip,
  type LineColumn,
  type LineRow,
  type PivotAggregate,
  type QueryField,
  type QueryGroup,
  type TableColumn,
  type TableSort,
} from '@miguelalrendon/ui'
import { clients } from '@/data/mock'

const allColumns: TableColumn[] = [
  { key: 'name', label: 'Cliente', sortable: true },
  { key: 'sector', label: 'Sector', sortable: true },
  { key: 'city', label: 'Ciudad', sortable: true },
  { key: 'projects', label: 'Proyectos', sortable: true, numeric: true },
  { key: 'mrr', label: 'Ingreso mensual', sortable: true, numeric: true, format: (value) => formatMoney(value as number) },
]
const choices = ref<ColumnChoice[]>(allColumns.map(({ key, label }) => ({ key, label, visible: true, locked: key === 'name' })))
const columns = computed(() => choices.value.filter((choice) => choice.visible).flatMap((choice) => allColumns.filter((column) => column.key === choice.key)))

const quickFilters = [
  { id: 'multi', label: 'Varios proyectos' },
  { id: 'top', label: 'Ingreso alto' },
]
const rules: Record<string, (client: (typeof clients)[number]) => boolean> = {
  multi: (client) => client.projects > 1,
  top: (client) => client.mrr > 40000,
}
const search = ref('')
const active = ref<string[]>(['multi'])
const sort = ref<TableSort | null>({ key: 'name', dir: 'asc' })
const page = ref(1)
const pageSize = ref(5)
const selected = ref<(string | number)[]>([])
const expanded = ref<(string | number)[]>([])

const chips = computed<FilterChip[]>(() => [
  ...quickFilters.filter((filter) => active.value.includes(filter.id)).map((filter) => ({ id: filter.id, label: 'Filtro', value: filter.label })),
  ...(search.value ? [{ id: 'search', label: 'Búsqueda', value: search.value }] : []),
])
const found = computed(() =>
  clients.filter((client) => client.name.toLowerCase().includes(search.value.toLowerCase())).filter((client) => active.value.every((id) => rules[id](client))),
)
const sorted = computed(() => {
  const order = sort.value
  if (!order) return found.value
  const key = order.key as keyof (typeof clients)[number]
  const direction = order.dir === 'asc' ? 1 : -1
  return [...found.value].sort((a, b) => direction * String(a[key]).localeCompare(String(b[key]), 'es', { numeric: true }))
})
const rows = computed(() => sorted.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value) as unknown as Record<string, unknown>[])
const totals = computed(() => ({ mrr: found.value.reduce((sum, client) => sum + client.mrr, 0) }))

watch([search, active, pageSize], () => (page.value = 1))

function removeChip(id: string) {
  if (id === 'search') search.value = ''
  else active.value = active.value.filter((filter) => filter !== id)
}
function clearFilters() {
  search.value = ''
  active.value = []
}
function changeDensity(mode: DensityMode) {
  density.mode = mode
  applyDensity()
}
function bulk(id: string) {
  notify('success', id === 'export' ? 'Exportación preparada' : 'Clientes archivados', `${selected.value.length} seleccionados.`)
}
function openRow(row: Record<string, unknown>) {
  notify('info', 'Abrir cliente', String(row.name))
}
function openMovement(row: Record<string, unknown>) {
  notify('info', 'Abrir movimiento', String(row.concept))
}
function resetColumns() {
  choices.value = allColumns.map(({ key, label }) => ({ key, label, visible: true, locked: key === 'name' }))
}

const fields: QueryField[] = [
  { key: 'name', label: 'Cliente', type: 'text' },
  { key: 'mrr', label: 'Ingreso mensual', type: 'number' },
  {
    key: 'sector',
    label: 'Sector',
    type: 'enum',
    options: [...new Set(clients.map((client) => client.sector))].map((sector) => ({ value: sector, label: sector })),
  },
  { key: 'since', label: 'Alta', type: 'date' },
]
const MOVEMENTS = 10_000
const people = ['Atlas', 'Boreal', 'Cénit', 'Delta', 'Eco', 'Faro']
const movements: Record<string, unknown>[] = Array.from({ length: MOVEMENTS }, (_, index) => ({
  id: index + 1,
  client: people[index % people.length],
  concept: `Movimiento ${index + 1}`,
  amount: ((index * 37) % 9000) / 3 - (index % 11 === 0 ? 800 : 0),
}))
const movementColumns: TableColumn[] = [
  { key: 'id', label: 'Folio', sortable: true, numeric: true },
  { key: 'client', label: 'Cliente', sortable: true },
  { key: 'concept', label: 'Concepto' },
  { key: 'amount', label: 'Importe', sortable: true, numeric: true, format: (value) => (typeof value === 'number' ? formatMoney(value) : '') },
]
const movementSort = ref<TableSort | null>(null)

const quarters = ['T1', 'T2', 'T3', 'T4']
const sectors = [...new Set(clients.map((client) => client.sector))]
const sales = Array.from({ length: 64 }, (_, index) => ({
  sector: sectors[index % sectors.length],
  quarter: quarters[index % quarters.length],
  year: 2025 + (index % 2),
  amount: ((index * 53) % 900) + 100,
}))
const aggregate = ref<PivotAggregate>('sum')
const aggregateOptions = [
  { value: 'sum', label: 'Suma' },
  { value: 'count', label: 'Conteo' },
  { value: 'avg', label: 'Promedio' },
  { value: 'min', label: 'Mínimo' },
  { value: 'max', label: 'Máximo' },
]

const lineColumns: LineColumn[] = [
  { key: 'concept', label: 'Concepto', required: true },
  {
    key: 'unit',
    label: 'Unidad',
    type: 'select',
    required: true,
    options: [
      { value: 'pz', label: 'Pieza' },
      { value: 'h', label: 'Hora' },
    ],
  },
  { key: 'qty', label: 'Cantidad', type: 'number', required: true, total: true },
  { key: 'price', label: 'Precio', type: 'number', required: true, format: 'money' },
  { key: 'subtotal', label: 'Subtotal', compute: (row) => (Number(row.qty) || 0) * (Number(row.price) || 0), total: true, format: 'money' },
]
const lines = ref<LineRow[]>([
  { id: 1, concept: 'Licencia anual', unit: 'pz', qty: 3, price: 1800 },
  { id: 2, concept: 'Implantación', unit: 'h', qty: 24, price: 650 },
])
let lineId = 2
const newLine = (): LineRow => ({ id: ++lineId, concept: '', unit: 'pz', qty: 1, price: 0 })

const query = ref<QueryGroup>({ id: 'root', combinator: 'and', children: [{ id: 'first', field: 'name', operator: 'contains', value: 'a' }] })
</script>

<template>
  <div class="kit-family">
    <NebulaCard title="Tabla con barra de herramientas">
      <div class="span-all stack">
        <NebulaTableToolbar
          v-model:search="search"
          v-model:active-filters="active"
          :quick-filters="quickFilters"
          :bulk-actions="[
            { id: 'export', label: 'Exportar', icon: 'download' },
            { id: 'archive', label: 'Archivar', icon: 'archive' },
          ]"
          :selected-count="selected.length"
          :density="density.mode"
          @update:density="changeDensity"
          @bulk-action="bulk"
        />
        <div class="inline"><NebulaColumnChooser v-model:columns="choices" @reset="resetColumns" /></div>
        <NebulaFilterChips :filters="chips" @remove="removeChip" @clear="clearFilters" />
        <NebulaTable
          v-model:sort="sort"
          v-model:selected="selected"
          v-model:expanded="expanded"
          ariaLabel="Clientes de ejemplo"
          row-key="id"
          :columns="columns"
          :rows="rows"
          :totals="totals"
          manual-sort
          selectable
          expandable
          @row-click="openRow"
        >
          <template #cell-sector="{ value }"
            ><NebulaBadge tone="info">{{ value }}</NebulaBadge></template
          >
          <template #row-actions="{ row }"><NebulaButton size="sm" variant="bordered" icon="eye" :label="`Ver ${row.name}`" @click="openRow(row)" /></template>
          <template #expanded="{ row }"
            ><p class="muted">Contacto: {{ row.contact }} · {{ row.email }}</p></template
          >
        </NebulaTable>
        <NebulaPagination v-model:page="page" v-model:page-size="pageSize" :total="found.length" :page-size-options="[5, 10]" jump />
      </div>
    </NebulaCard>
    <NebulaCard title="Tabla virtualizada">
      <div class="span-all">
        <NebulaVirtualTable
          v-model:sort="movementSort"
          ariaLabel="Movimientos de ejemplo"
          row-key="id"
          :columns="movementColumns"
          :rows="movements"
          :height="320"
          @row-click="openMovement"
        />
      </div>
    </NebulaCard>
    <NebulaCard title="Tabla dinámica">
      <div class="span-all stack">
        <NebulaSelect v-model="aggregate" label="Operación" :options="aggregateOptions" />
        <NebulaPivotTable
          :rows="sales"
          :row-fields="['sector']"
          :col-fields="['year', 'quarter']"
          value-field="amount"
          :aggregate="aggregate"
          value-format="money"
          :field-labels="{ sector: 'Sector' }"
          ariaLabel="Ventas por sector, año y trimestre"
        />
      </div>
    </NebulaCard>
    <NebulaCard title="Rejilla de renglones">
      <div class="span-all">
        <NebulaEditableLineGrid v-model="lines" row-key="id" :columns="lineColumns" :new-row="newLine" ariaLabel="Renglones de la cotización" />
      </div>
    </NebulaCard>
    <NebulaCard title="Constructor de consultas">
      <div class="span-all stack">
        <NebulaQueryBuilder v-model="query" :fields="fields" :max-depth="3" />
      </div>
    </NebulaCard>
  </div>
</template>

<style scoped src="./kit.css"></style>
