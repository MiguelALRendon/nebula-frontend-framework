<script setup lang="ts">
import NebulaStackedBarChart from './NebulaStackedBarChart.vue'
import NebulaProvider from './NebulaProvider.vue'

const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const eight = (length: number) =>
  Array.from({ length: 8 }, (_, index) => ({
    id: `s${index}`,
    label: `Serie ${index + 1}`,
    values: Array.from({ length }, (_, point) => (((index + 2) * (point + 3)) % 17) + 2),
  }))
const quarters = ['T1', 'T2', 'T3', 'T4']
const parts = [
  { id: 'a', label: 'Producto A', values: [10, 20, 15, 0] },
  { id: 'b', label: 'Producto B', values: [30, 20, 25, 0] },
]
const variants = [
  { id: 'vacio', props: { categories: [], series: [], ariaLabel: 'Ventas por producto' } },
  { id: 'absoluto', props: { categories: quarters, series: parts, ariaLabel: 'Ventas por producto' } },
  { id: 'porcentaje', props: { categories: quarters, series: parts, mode: 'percent' as const, ariaLabel: 'Ventas por producto' } },
  { id: 'ocho-series', props: { categories: quarters, series: eight(4), ariaLabel: 'Ocho series' } },
  {
    id: 'minusculo',
    props: {
      categories: quarters,
      series: [
        { id: 'g', label: 'Grande', values: [1000, 1000, 1000, 1000] },
        { id: 'p', label: 'Pequeño', values: [1, 2, 1, 3] },
      ],
      ariaLabel: 'Segmentos diminutos',
    },
  },
  { id: 'oculta', props: { categories: quarters, series: parts, hiddenIds: ['a'], ariaLabel: 'Serie oculta' } },
  { id: 'con-tabla', props: { categories: quarters, series: parts, dataToggle: true, ariaLabel: 'Ventas por producto' } },
]
</script>

<template>
  <Story id="nebulastackedbarchart" title="NebulaStackedBarChart">
    <Variant v-for="variant in variants" :id="`nebulastackedbarchart-${variant.id}`" :key="variant.id" :title="variant.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" locale="es" />
        <NebulaStackedBarChart v-bind="variant.props" />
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
