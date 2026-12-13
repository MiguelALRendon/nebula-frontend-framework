<script setup lang="ts">
import { ref } from 'vue'
import NebulaDateRangePicker from './NebulaDateRangePicker.vue'

type Rango = { start: string; end: string } | null
const completo: Rango = { start: '2026-03-05', end: '2026-03-12' }
const estados: { id: string; value: Rango; disabled?: boolean }[] = [
  { id: 'cerrado', value: null },
  { id: 'con-rango', value: completo },
  { id: 'hover', value: completo },
  { id: 'presionado', value: completo },
  { id: 'foco', value: completo },
  { id: 'abierto', value: completo },
  { id: 'parcial', value: null },
  { id: 'deshabilitado', value: completo, disabled: true },
]
const valores = ref<Record<string, Rango>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
</script>

<template>
  <Story id="nebuladaterangepicker" title="NebulaDateRangePicker">
    <Variant v-for="estado in estados" :id="`nebuladaterangepicker-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaDateRangePicker v-model="valores[estado.id]" label="Periodo" today="2026-03-15" region="mx" :disabled="estado.disabled" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 26rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
