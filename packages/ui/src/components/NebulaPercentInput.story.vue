<script setup lang="ts">
import { ref } from 'vue'
import NebulaPercentInput from './NebulaPercentInput.vue'

const estados = [
  { id: 'reposo', value: 12.5 },
  { id: 'hover', value: 12.5 },
  { id: 'presionado', value: 12.5 },
  { id: 'foco', value: 12.5 },
  { id: 'vacio', value: null },
  { id: 'error', value: 12.5, error: 'Descuento no permitido' },
  { id: 'deshabilitado', value: 12.5, disabled: true },
  { id: 'limite-alcanzado', value: 100 },
]
const valores = ref<Record<string, number | null>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
</script>

<template>
  <Story id="nebulapercentinput" title="NebulaPercentInput">
    <Variant v-for="estado in estados" :id="`nebulapercentinput-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaPercentInput
          v-model="valores[estado.id]"
          label="Descuento"
          :step="0.5"
          :error="estado.error"
          :disabled="estado.disabled"
          hint="Sobre el subtotal"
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
