<script setup lang="ts">
import NebulaComboChart from './NebulaComboChart.vue'
import NebulaProvider from './NebulaProvider.vue'

const categories = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun']
const bars = [
  { id: 'v', label: 'Ventas', values: [1000, 1400, 1200, 1800, 2000, 1700] },
  { id: 'c', label: 'Costos', values: [600, 800, 700, 1000, 1100, 900] },
]
const line = { id: 'm', label: 'Margen', values: [0.12, 0.18, 0.16, 0.22, 0.25, 0.21] }
const eightBars = Array.from({ length: 8 }, (_, index) => ({
  id: `b${index}`,
  label: `Barra ${index + 1}`,
  values: categories.map((_, point) => (((index + 3) * (point + 2)) % 9) + 1),
}))
const variants = [
  { id: 'vacio', props: { categories: [], bars: [], line: { id: 'm', label: 'Margen', values: [] }, ariaLabel: 'Ventas y margen' } },
  { id: 'dos-ejes', props: { categories, bars, line, ariaLabel: 'Ventas y margen' } },
  { id: 'ocho-barras', props: { categories, bars: eightBars, line, ariaLabel: 'Ocho barras' } },
  { id: 'linea-oculta', props: { categories, bars, line, hiddenIds: ['m'], ariaLabel: 'Línea oculta' } },
]
</script>

<template>
  <Story id="nebulacombochart" title="NebulaComboChart">
    <Variant v-for="variant in variants" :id="`nebulacombochart-${variant.id}`" :key="variant.id" :title="variant.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" locale="es" />
        <NebulaComboChart v-bind="variant.props" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--sp-4);
  width: min(100vw, 40rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
  overflow-wrap: anywhere;
}
</style>
