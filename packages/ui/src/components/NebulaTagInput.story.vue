<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaTagInput, { type TagRejection } from './NebulaTagInput.vue'

interface Estado {
  id: string
  value: string[]
  max?: number
  maxLength?: number
  disabled?: boolean
}

const estados: Estado[] = [
  { id: 'vacio', value: [], max: 5, maxLength: 20 },
  { id: 'hover', value: [], max: 5, maxLength: 20 },
  { id: 'presionado', value: ['urgente'], max: 5, maxLength: 20 },
  { id: 'foco', value: [], max: 5, maxLength: 20 },
  { id: 'con-etiquetas', value: ['urgente', 'cliente', 'facturación'], max: 5, maxLength: 20 },
  { id: 'maximo', value: ['a', 'b', 'c', 'd', 'e'], max: 5, maxLength: 20 },
  { id: 'error', value: ['urgente'], max: 5, maxLength: 20 },
  { id: 'deshabilitado', value: ['urgente'], max: 5, maxLength: 20, disabled: true },
]

const valores = ref<Record<string, string[]>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
const registros = reactive<Record<string, string[]>>({})
const anota = (id: string, texto: string): void => {
  registros[id] = [...(registros[id] ?? []), texto]
}
const rechazo = (id: string, motivo: TagRejection): void => anota(id, `invalid:${motivo.tag}:${motivo.reason}`)
</script>

<template>
  <Story id="nebulataginput" title="NebulaTagInput">
    <Variant v-for="estado in estados" :id="`nebulataginput-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaTagInput
          v-model="valores[estado.id]"
          label="Etiquetas"
          placeholder="Escribe y pulsa Enter"
          hint="Separa varias con coma o punto y coma"
          :max="estado.max"
          :max-length="estado.maxLength"
          :disabled="estado.disabled"
          @update:model-value="anota(estado.id, `update:${$event.join(',')}`)"
          @invalid="rechazo(estado.id, $event)"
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
