<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  NBadge,
  NButton,
  NCard,
  NebulaTable,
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
  type QueryField,
  type QueryGroup,
  type TableColumn,
  type TableSort,
} from '@nebula/ui'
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
const query = ref<QueryGroup>({ id: 'root', combinator: 'and', children: [{ id: 'first', field: 'name', operator: 'contains', value: 'a' }] })
</script>

<template>
  <div class="kit-family">
    <NCard title="Tabla con barra de herramientas">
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
            ><NBadge tone="info">{{ value }}</NBadge></template
          >
          <template #row-actions="{ row }"><NButton size="sm" variant="bordered" icon="eye" :label="`Ver ${row.name}`" @click="openRow(row)" /></template>
          <template #expanded="{ row }"
            ><p class="muted">Contacto: {{ row.contact }} · {{ row.email }}</p></template
          >
        </NebulaTable>
        <NebulaPagination v-model:page="page" v-model:page-size="pageSize" :total="found.length" :page-size-options="[5, 10]" jump />
      </div>
    </NCard>
    <NCard title="Constructor de consultas">
      <div class="span-all stack">
        <NebulaQueryBuilder v-model="query" :fields="fields" :max-depth="3" />
      </div>
    </NCard>
  </div>
</template>

<style scoped src="./kit.css"></style>
