<script setup lang="ts">
import { storyColor } from '../utils/chartStoryColors'
import NebulaLineChart from './NebulaLineChart.vue'
import NebulaProvider from './NebulaProvider.vue'

const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const eight = (length: number) =>
  Array.from({ length: 8 }, (_, index) => ({
    id: `s${index}`,
    label: `Serie ${index + 1}`,
    values: Array.from({ length }, (_, point) => (((index + 2) * (point + 3)) % 17) + 2),
  }))
const colors12 = Array.from({ length: 12 }, (_, index) => storyColor(index))
const sales = [
  { id: 'ventas', label: 'Ventas', values: [12, 18, 15, 22, 30, 28] },
  { id: 'costos', label: 'Costos', values: [8, 10, 9, 14, 16, 15] },
]
const variants = [
  { id: 'vacio', props: { categories: [], series: [], ariaLabel: 'Ventas mensuales' } },
  { id: 'un-dato', props: { categories: ['Ene'], series: [{ id: 'a', label: 'Ventas', values: [12] }], ariaLabel: 'Ventas mensuales' } },
  {
    id: 'dos-ejes',
    props: {
      categories: months.slice(0, 6),
      series: [sales[0], { ...sales[1], axis: 'secondary' as const, values: [0.4, 0.5, 0.45, 0.6, 0.7, 0.65] }],
      ariaLabel: 'Ventas y margen',
    },
  },
  { id: 'ocho-series', props: { categories: months, series: eight(12), ariaLabel: 'Ocho series' } },
  {
    id: 'doce-puntos',
    props: {
      categories: months,
      series: [{ id: 'a', label: 'Ventas', values: months.map((_, index) => ((index * 7) % 13) + 3), pointColors: colors12 }],
      ariaLabel: 'Doce puntos',
    },
  },
  { id: 'oculta', props: { categories: months.slice(0, 6), series: sales, hiddenIds: ['costos'], ariaLabel: 'Serie oculta' } },
  {
    id: 'largo',
    props: {
      categories: ['Enero extraordinario', 'Febrero', 'Marzo'],
      series: [{ id: 'larga', label: 'SerieConUnNombreMuyLargoSinEspaciosParaProbarDesborde', values: [3, 5, 4] }],
      ariaLabel: 'Textos largos',
    },
  },
]
</script>

<template>
  <Story id="nebulalinechart" title="NebulaLineChart">
    <Variant v-for="variant in variants" :id="`nebulalinechart-${variant.id}`" :key="variant.id" :title="variant.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" locale="es" />
        <NebulaLineChart v-bind="variant.props" />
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
