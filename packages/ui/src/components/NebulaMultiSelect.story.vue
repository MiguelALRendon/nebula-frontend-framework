<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaMultiSelect, { type MultiSelectOption } from './NebulaMultiSelect.vue'

const PERSONAS: MultiSelectOption[] = [
  { value: 'alv', label: 'Álvaro Ruiz' },
  { value: 'mar', label: 'María López' },
  { value: 'mat', label: 'Mateo Díaz' },
  { value: 'luc', label: 'Lucía Pérez', disabled: true },
  { value: 'sof', label: 'Sofía Martín' },
]

interface Estado {
  id: string
  value: string[]
  max?: number
  error?: string
  disabled?: boolean
}

const estados: Estado[] = [
  { id: 'vacio', value: [] },
  { id: 'hover', value: [] },
  { id: 'presionado', value: [] },
  { id: 'foco', value: [] },
  { id: 'con-etiquetas', value: ['alv', 'mar'] },
  { id: 'maximo', value: ['alv', 'mar'], max: 2 },
  { id: 'abierto', value: ['mar'], max: 3 },
  { id: 'sin-resultados', value: [] },
  { id: 'error', value: [], error: 'Elige al menos una persona' },
  { id: 'deshabilitado', value: ['alv'], disabled: true },
]

const valores = ref<Record<string, string[]>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
const registros = reactive<Record<string, string[]>>({})
const anota = (id: string, valor: string[]): void => {
  registros[id] = [...(registros[id] ?? []), `update:${valor.join(',')}`]
}
</script>

<template>
  <Story id="nebulamultiselect" title="NebulaMultiSelect">
    <Variant v-for="estado in estados" :id="`nebulamultiselect-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaMultiSelect
          v-model="valores[estado.id]"
          label="Responsables"
          placeholder="Busca personas"
          :options="PERSONAS"
          :max="estado.max"
          :error="estado.error"
          :disabled="estado.disabled"
          @update:model-value="anota(estado.id, $event)"
        />
        <ul data-testid="event-log" class="event-log">
          <li v-for="(entrada, indice) in registros[estado.id] ?? []" :key="indice">{{ entrada }}</li>
        </ul>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 24rem);
  min-height: 24rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.event-log {
  margin: var(--sp-4) 0 0;
  padding: 0;
  list-style: none;
  font-size: var(--fs-xs);
  color: var(--text-2);
}
</style>
