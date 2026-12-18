<script setup lang="ts">
import NebulaRadarChart from './NebulaRadarChart.vue'
import NebulaProvider from './NebulaProvider.vue'

const axes = ['Calidad', 'Precio', 'Soporte', 'Rapidez', 'Diseño']
const two = [
  { id: 'a', label: 'Producto A', values: [8, 6, 7, 9, 5] },
  { id: 'b', label: 'Producto B', values: [5, 9, 6, 4, 8] },
]
const eight = Array.from({ length: 8 }, (_, index) => ({
  id: `s${index}`,
  label: `Serie ${index + 1}`,
  values: axes.map((_, axis) => (((index + 2) * (axis + 3)) % 9) + 1),
}))
const variants = [
  { id: 'vacio', props: { axes: [], series: [], ariaLabel: 'Comparativo' } },
  { id: 'pocos-ejes', props: { axes: ['Calidad', 'Precio'], series: [{ id: 'a', label: 'Producto A', values: [8, 6] }], ariaLabel: 'Pocos ejes' } },
  { id: 'dos-series', props: { axes, series: two, max: 10, ariaLabel: 'Comparativo de productos' } },
  { id: 'ocho-series', props: { axes, series: eight, ariaLabel: 'Ocho series' } },
  { id: 'oculta', props: { axes, series: two, hiddenIds: ['b'], ariaLabel: 'Serie oculta' } },
]
</script>

<template>
  <Story id="nebularadarchart" title="NebulaRadarChart">
    <Variant v-for="variant in variants" :id="`nebularadarchart-${variant.id}`" :key="variant.id" :title="variant.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" locale="es" />
        <NebulaRadarChart v-bind="variant.props" />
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
