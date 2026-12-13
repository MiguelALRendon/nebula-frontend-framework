<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaTableToolbar, { type BulkAction, type QuickFilter } from './NebulaTableToolbar.vue'
import type { DensityMode } from '../stores/density'

const quickFilters: QuickFilter[] = [
  { id: 'open', label: 'Abiertos' },
  { id: 'late', label: 'Vencidos' },
]
const bulkActions: BulkAction[] = [
  { id: 'export', label: 'Exportar', icon: 'download' },
  { id: 'archive', label: 'Archivar', icon: 'archive' },
]
const estados = [
  { id: 'reposo', selectedCount: 0 },
  { id: 'seleccion', selectedCount: 2 },
  { id: 'hover', selectedCount: 0 },
  { id: 'presionado', selectedCount: 0 },
  { id: 'foco', selectedCount: 0 },
]

const state = reactive(Object.fromEntries(estados.map(({ id }) => [id, { search: '', activeFilters: ['open'], density: 'comfortable' as DensityMode }])))
const events = ref('')
const note = (name: string, detail: unknown) => (events.value = `${name}:${JSON.stringify(detail)}`)
function change(id: string, key: 'search' | 'activeFilters' | 'density', value: unknown) {
  Object.assign(state[id], { [key]: value })
  note(`update:${key}`, value)
}
</script>

<template>
  <Story id="nebulatabletoolbar" title="NebulaTableToolbar">
    <Variant v-for="estado in estados" :id="`nebulatabletoolbar-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaTableToolbar
          v-bind="state[estado.id]"
          :quick-filters="quickFilters"
          :bulk-actions="bulkActions"
          :selected-count="estado.selectedCount"
          @update:search="change(estado.id, 'search', $event)"
          @update:active-filters="change(estado.id, 'activeFilters', $event)"
          @update:density="change(estado.id, 'density', $event)"
          @bulk-action="note('bulk-action', $event)"
        />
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
