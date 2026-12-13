<script setup lang="ts">
import { reactive } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaSortableList, { type SortItem } from './NebulaSortableList.vue'

const pasos: SortItem[] = [
  { id: '1', label: 'Capturar la solicitud' },
  { id: '2', label: 'Validar presupuesto y centro de costo del área solicitante' },
  { id: '3', label: 'Autorizar' },
]

const estados = [
  { id: 'reposo', items: pasos },
  { id: 'hover', items: pasos },
  { id: 'foco', items: pasos },
  { id: 'arrastrando', items: pasos },
  { id: 'tomado', items: pasos },
  { id: 'vacio', items: [] },
  { id: 'deshabilitado', items: pasos, disabled: true },
  { id: 'ampliado', items: pasos, maxHeight: 'calc(var(--h-row) * 2)', narrow: true },
]

const values = reactive<Record<string, SortItem[]>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.items])))
</script>

<template>
  <Story id="nebulasortablelist" title="NebulaSortableList">
    <Variant v-for="estado in estados" :id="`nebulasortablelist-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root" :class="{ narrow: estado.narrow }">
        <NebulaProvider :ambient="false" />
        <p class="story-title">Flujo de aprobación</p>
        <NebulaSortableList v-model="values[estado.id]" label="Pasos del flujo" :disabled="estado.disabled" :max-height="estado.maxHeight" />
        <output data-testid="events">{{ values[estado.id].map((item) => item.id).join(',') }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 32rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.story-root.narrow {
  width: min(100vw, 25rem);
}
output {
  display: block;
  margin-top: var(--sp-3);
  color: var(--text-2);
  font-size: var(--fs-sm);
}
</style>
