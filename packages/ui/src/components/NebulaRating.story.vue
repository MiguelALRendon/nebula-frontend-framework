<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaRating from './NebulaRating.vue'

interface Estado {
  id: string
  value: number
  mode?: 'stars' | 'levels'
  levelLabels?: string[]
  max?: number
  readonly?: boolean
  disabled?: boolean
}

const estados: Estado[] = [
  { id: 'cero', value: 0 },
  { id: 'hover', value: 0 },
  { id: 'presionado', value: 2 },
  { id: 'foco', value: 3 },
  { id: 'parcial', value: 3 },
  { id: 'maximo', value: 5 },
  { id: 'niveles', value: 2, mode: 'levels', max: 3, levelLabels: ['Bajo', 'Medio', 'Alto'] },
  { id: 'solo-lectura', value: 4, readonly: true },
  { id: 'deshabilitado', value: 3, disabled: true },
]

const valores = ref<Record<string, number>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
const registros = reactive<Record<string, string[]>>({})
const anota = (id: string, valor: number): void => {
  registros[id] = [...(registros[id] ?? []), `update:${valor}`]
}
</script>

<template>
  <Story id="nebularating" title="NebulaRating">
    <Variant v-for="estado in estados" :id="`nebularating-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaRating
          v-model="valores[estado.id]"
          :label="estado.mode === 'levels' ? 'Prioridad' : 'Calificación del servicio'"
          :mode="estado.mode"
          :max="estado.max"
          :level-labels="estado.levelLabels"
          :readonly="estado.readonly"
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
