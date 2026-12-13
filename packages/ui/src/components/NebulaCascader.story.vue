<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaCascader, { type CascaderNode } from './NebulaCascader.vue'

const LUGARES: CascaderNode[] = [
  {
    value: 'mx',
    label: 'México',
    children: [
      {
        value: 'jal',
        label: 'Jalisco',
        children: [
          { value: 'gdl', label: 'Guadalajara' },
          { value: 'zap', label: 'Zapopan' },
        ],
      },
      { value: 'nl', label: 'Nuevo León', children: [{ value: 'mty', label: 'Monterrey' }] },
      { value: 'son', label: 'Sonora', disabled: true, children: [{ value: 'her', label: 'Hermosillo' }] },
    ],
  },
  {
    value: 'ca',
    label: 'Canadá',
    children: [
      {
        value: 'on',
        label: 'Ontario',
        children: [
          { value: 'tor', label: 'Toronto' },
          { value: 'ott', label: 'Ottawa' },
        ],
      },
    ],
  },
  { value: 'us', label: 'Estados Unidos', children: [{ value: 'tx', label: 'Texas', children: [{ value: 'aus', label: 'Austin' }] }] },
]

interface Estado {
  id: string
  value: string[]
  options?: CascaderNode[]
  error?: string
  disabled?: boolean
}

const estados: Estado[] = [
  { id: 'cerrado', value: [] },
  { id: 'hover', value: [] },
  { id: 'presionado', value: [] },
  { id: 'foco', value: [] },
  { id: 'con-ruta', value: ['mx', 'jal', 'gdl'] },
  { id: 'abierto', value: [] },
  { id: 'abierto-ruta', value: ['mx', 'jal', 'gdl'] },
  { id: 'vacio', value: [], options: [] },
  { id: 'error', value: [], error: 'Elige una ciudad' },
  { id: 'deshabilitado', value: ['mx', 'jal', 'gdl'], disabled: true },
]

const valores = ref<Record<string, string[]>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
const registros = reactive<Record<string, string[]>>({})
const anota = (id: string, valor: string[]): void => {
  registros[id] = [...(registros[id] ?? []), `update:${valor.join('/')}`]
}
</script>

<template>
  <Story id="nebulacascader" title="NebulaCascader">
    <Variant v-for="estado in estados" :id="`nebulacascader-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaCascader
          v-model="valores[estado.id]"
          label="Ubicación"
          :options="estado.options ?? LUGARES"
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
  min-height: 22rem;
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
