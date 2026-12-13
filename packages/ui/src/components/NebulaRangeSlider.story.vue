<script setup lang="ts">
import { ref } from 'vue'
import NebulaRangeSlider from './NebulaRangeSlider.vue'

const marcas = [
  { value: 0, label: '$0' },
  { value: 250, label: '$250' },
  { value: 500, label: '$500' },
  { value: 750, label: '$750' },
  { value: 1000, label: '$1,000' },
]
type Par = [number, number]
const estados: { id: string; value: Par; disabled?: boolean; marks?: typeof marcas; step?: number; minGap?: number }[] = [
  { id: 'reposo', value: [200, 700] },
  { id: 'hover', value: [200, 700] },
  { id: 'presionado', value: [200, 700] },
  { id: 'foco', value: [200, 700] },
  { id: 'deshabilitado', value: [200, 700], disabled: true },
  { id: 'con-marcas', value: [250, 750], marks: marcas, step: 250 },
  { id: 'separacion-minima', value: [400, 500], minGap: 100 },
]
const valores = ref<Record<string, Par>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
</script>

<template>
  <Story id="nebularangeslider" title="NebulaRangeSlider">
    <Variant v-for="estado in estados" :id="`nebularangeslider-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaRangeSlider
          v-model="valores[estado.id]"
          label="Precio"
          :min="0"
          :max="1000"
          :step="estado.step ?? 10"
          :min-gap="estado.minGap"
          show-value
          :marks="estado.marks"
          :disabled="estado.disabled"
        />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 28rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
