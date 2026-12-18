<script setup lang="ts">
import { storyColor } from '../utils/chartStoryColors'
import NebulaWaterfallChart from './NebulaWaterfallChart.vue'
import NebulaProvider from './NebulaProvider.vue'

const flow = [
  { id: 'i', label: 'Inicio', value: 1000, kind: 'total' as const },
  { id: 'v', label: 'Ventas', value: 600 },
  { id: 'c', label: 'Costos', value: -450 },
  { id: 'g', label: 'Gastos', value: -350 },
  { id: 'f', label: 'Final', value: 800, kind: 'total' as const },
]
const eight = Array.from({ length: 8 }, (_, index) => ({
  id: `p${index}`,
  label: `Paso ${index + 1}`,
  value: index % 2 ? -(index * 20) : index * 30 + 40,
  color: storyColor(index),
}))
const variants = [
  { id: 'vacio', props: { steps: [], ariaLabel: 'Flujo de caja' } },
  { id: 'flujo', props: { steps: flow, ariaLabel: 'Flujo de caja' } },
  {
    id: 'negativo',
    props: {
      steps: [
        { id: 'a', label: 'Pérdida', value: -300 },
        { id: 'b', label: 'Ajuste', value: -100 },
        { id: 'c', label: 'Recuperación', value: 150 },
      ],
      ariaLabel: 'Saldo negativo',
    },
  },
  { id: 'ocho-pasos', props: { steps: eight, ariaLabel: 'Ocho pasos' } },
  { id: 'con-tabla', props: { steps: flow, dataToggle: true, ariaLabel: 'Flujo de caja' } },
]
</script>

<template>
  <Story id="nebulawaterfallchart" title="NebulaWaterfallChart">
    <Variant v-for="variant in variants" :id="`nebulawaterfallchart-${variant.id}`" :key="variant.id" :title="variant.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" locale="es" />
        <NebulaWaterfallChart v-bind="variant.props" />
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
