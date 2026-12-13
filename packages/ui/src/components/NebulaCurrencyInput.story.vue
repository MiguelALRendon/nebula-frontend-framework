<script setup lang="ts">
import { ref } from 'vue'
import NebulaCurrencyInput from './NebulaCurrencyInput.vue'

const estados = [
  { id: 'reposo', value: 1234.5 },
  { id: 'hover', value: 1234.5 },
  { id: 'presionado', value: 1234.5 },
  { id: 'foco', value: 1234.5 },
  { id: 'vacio', value: null },
  { id: 'negativo', value: -1234.5 },
  { id: 'error', value: 1234.5, error: 'Importe no autorizado' },
  { id: 'deshabilitado', value: 1234.5, disabled: true },
  { id: 'limite-alcanzado', value: 1000, min: 0, max: 1000 },
]
const valores = ref<Record<string, number | null>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
</script>

<template>
  <Story id="nebulacurrencyinput" title="NebulaCurrencyInput">
    <Variant v-for="estado in estados" :id="`nebulacurrencyinput-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaCurrencyInput
          v-model="valores[estado.id]"
          label="Importe"
          :min="estado.min"
          :max="estado.max"
          :error="estado.error"
          :disabled="estado.disabled"
          hint="Con IVA"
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
