<script setup lang="ts">
import { ref } from 'vue'
import NebulaMonthPicker from './NebulaMonthPicker.vue'

const estados = [
  { id: 'cerrado', value: '' },
  { id: 'con-valor', value: '2026-03' },
  { id: 'hover', value: '2026-03' },
  { id: 'presionado', value: '2026-03' },
  { id: 'foco', value: '2026-03' },
  { id: 'abierto', value: '2026-03' },
  { id: 'abierto-con-limites', value: '2026-06', min: '2026-03', max: '2026-09' },
  { id: 'deshabilitado', value: '2026-03', disabled: true },
]
const valores = ref<Record<string, string>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
</script>

<template>
  <Story id="nebulamonthpicker" title="NebulaMonthPicker">
    <Variant v-for="estado in estados" :id="`nebulamonthpicker-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaMonthPicker v-model="valores[estado.id]" label="Periodo fiscal" region="mx" :min="estado.min" :max="estado.max" :disabled="estado.disabled" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 22rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
