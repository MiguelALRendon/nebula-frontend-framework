<script setup lang="ts">
import { storyColor } from '../utils/chartStoryColors'
import { computed, reactive } from 'vue'
import NebulaChartLegend from './NebulaChartLegend.vue'
import NebulaLineChart from './NebulaLineChart.vue'
import NebulaProvider from './NebulaProvider.vue'

const three = [
  { id: 'ventas', label: 'Ventas' },
  { id: 'costos', label: 'Costos' },
  { id: 'margen', label: 'Margen' },
]
const eight = Array.from({ length: 8 }, (_, index) => ({ id: `s${index}`, label: `Serie ${index + 1}`, color: storyColor(index) }))
const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun']
const values = {
  ventas: [12, 18, 15, 22, 30, 28],
  costos: [8, 10, 9, 14, 16, 15],
  margen: [4, 8, 6, 8, 14, 13],
}
const variants = [
  { id: 'tres', items: three, orientation: 'horizontal' as const, start: ['ventas', 'costos', 'margen'], chart: false },
  { id: 'ocho', items: eight, orientation: 'horizontal' as const, start: eight.map((item) => item.id), chart: false },
  { id: 'todos-inactivos', items: three, orientation: 'horizontal' as const, start: [], chart: false },
  { id: 'vertical', items: three, orientation: 'vertical' as const, start: ['ventas'], chart: false },
  { id: 'con-grafica', items: three, orientation: 'horizontal' as const, start: ['ventas', 'costos', 'margen'], chart: true },
]
const state = reactive<Record<string, string[]>>(Object.fromEntries(variants.map((variant) => [variant.id, [...variant.start]])))
const series = three.map((item) => ({ ...item, values: values[item.id as keyof typeof values] }))
const hidden = computed(() => series.map((item) => item.id).filter((id) => !state['con-grafica'].includes(id)))
</script>

<template>
  <Story id="nebulachartlegend" title="NebulaChartLegend">
    <Variant v-for="variant in variants" :id="`nebulachartlegend-${variant.id}`" :key="variant.id" :title="variant.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" locale="es" />
        <NebulaChartLegend v-model="state[variant.id]" :items="variant.items" :orientation="variant.orientation" />
        <NebulaLineChart v-if="variant.chart" :categories="months" :series="series" :hiddenIds="hidden" ariaLabel="Ventas, costos y margen" />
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
