<script setup lang="ts">
import { ref } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaTable from './NebulaTable.vue'
import { formatNumber } from '../utils/region'
import type { TableColumn } from '../utils/table'

const money = (value: unknown) => formatNumber(value as number, { minimumFractionDigits: 2 })
const columns: TableColumn[] = [
  { key: 'folio', label: 'Folio', sortable: true },
  { key: 'cliente', label: 'Cliente', sortable: true },
  { key: 'importe', label: 'Importe', sortable: true, numeric: true, format: money },
]
const rows = [
  { id: 1, folio: 'PED-001', cliente: 'Comercializadora del Norte', importe: 1234.5 },
  { id: 2, folio: 'PED-002', cliente: 'Aceros Bajío', importe: 99 },
  { id: 3, folio: 'PED-003', cliente: 'Distribuidora Sur', importe: 540.25 },
]
const many = Array.from({ length: 40 }, (_, index) => ({
  id: index + 1,
  folio: `PED-${String(index + 1).padStart(3, '0')}`,
  cliente: `Cliente ${index + 1}`,
  importe: (index + 1) * 10,
}))

const base = { columns, rows, rowKey: 'id', ariaLabel: 'Pedidos' }
const estados: { id: string; props: Record<string, unknown>; actions?: boolean }[] = [
  { id: 'basica', props: {} },
  { id: 'orden', props: { sort: { key: 'importe', dir: 'asc' } } },
  { id: 'seleccion', props: { selectable: true, selected: [1] } },
  { id: 'hover', props: { selectable: true } },
  { id: 'presionado', props: { selectable: true } },
  { id: 'foco', props: { selectable: true } },
  { id: 'acciones', props: {}, actions: true },
  { id: 'cabecera-fija', props: { rows: many, stickyHeader: true, maxHeight: '18rem' } },
  { id: 'totales', props: { totals: { importe: 1873.75 } } },
  { id: 'expandible', props: { expandable: true, expanded: [1] } },
  { id: 'movil', props: { selectable: true, expandable: true, totals: { importe: 1873.75 } }, actions: true },
  { id: 'vacia', props: { rows: [], selectable: true } },
  { id: 'cargando', props: { loading: true, selectable: true } },
]

const events = ref('')
const selected = ref<Record<string, (string | number)[]>>({})
const note = (name: string, detail: unknown) => (events.value = `${name}:${JSON.stringify(detail)}`)
function choose(id: string, ids: (string | number)[]) {
  selected.value = { ...selected.value, [id]: ids }
  note('update:selected', ids)
}
</script>

<template>
  <Story id="nebulatable" title="NebulaTable">
    <Variant v-for="estado in estados" :id="`nebulatable-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaTable
          v-bind="{ ...base, ...estado.props }"
          :selected="selected[estado.id] ?? (estado.props.selected as number[] | undefined)"
          @update:selected="choose(estado.id, $event)"
          @update:sort="note('update:sort', $event)"
          @update:expanded="note('update:expanded', $event)"
          @row-click="note('row-click', $event.id)"
        >
          <template v-if="estado.actions" #row-actions="{ row }">
            <NebulaButton variant="bordered" size="sm" icon="edit" :label="`Editar ${row.folio}`" @click="note('edit', row.id)" />
          </template>
          <template #expanded="{ row }">Entrega programada para {{ row.cliente }}</template>
        </NebulaTable>
        <output data-testid="events">{{ events }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 44rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
output {
  display: block;
  margin-top: var(--sp-3);
  color: var(--text-2);
  font-size: var(--fs-sm);
}
</style>
