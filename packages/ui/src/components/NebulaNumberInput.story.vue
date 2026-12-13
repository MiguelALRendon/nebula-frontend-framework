<script setup lang="ts">
import { ref } from 'vue'
import NebulaNumberInput from './NebulaNumberInput.vue'

const estados = [
  { id: 'reposo', value: 12 },
  { id: 'hover', value: 12 },
  { id: 'presionado', value: 12 },
  { id: 'foco', value: 12 },
  { id: 'vacio', value: null },
  { id: 'error', value: 12, error: 'Cantidad no disponible' },
  { id: 'deshabilitado', value: 12, disabled: true },
  { id: 'limite-alcanzado', value: 20, min: 0, max: 20 },
]
const valores = ref<Record<string, number | null>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
</script>

<template>
  <Story id="nebulanumberinput" title="NebulaNumberInput">
    <Variant v-for="estado in estados" :id="`nebulanumberinput-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaNumberInput
          v-model="valores[estado.id]"
          label="Cantidad"
          :min="estado.min"
          :max="estado.max"
          :error="estado.error"
          :disabled="estado.disabled"
          hint="Unidades por caja"
        />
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
</style>
