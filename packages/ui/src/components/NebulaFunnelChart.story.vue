<script setup lang="ts">
import { storyColor } from '../utils/chartStoryColors'
import NebulaFunnelChart from './NebulaFunnelChart.vue'
import NebulaProvider from './NebulaProvider.vue'

const funnel = [
  { id: 'v', label: 'Visitas', value: 12000 },
  { id: 'p', label: 'Prospectos', value: 4800 },
  { id: 'o', label: 'Oportunidades', value: 1500 },
  { id: 'c', label: 'Clientes', value: 300 },
]
const eight = Array.from({ length: 8 }, (_, index) => ({
  id: `e${index}`,
  label: `Etapa ${index + 1}`,
  value: 1000 - index * 110,
  color: storyColor(index),
}))
const variants = [
  { id: 'vacio', props: { stages: [], ariaLabel: 'Conversión' } },
  { id: 'conversion', props: { stages: funnel, ariaLabel: 'Conversión de ventas' } },
  {
    id: 'etapa-cero',
    props: {
      stages: [
        { id: 'a', label: 'Inicio', value: 0 },
        { id: 'b', label: 'Siguiente', value: 40 },
        { id: 'c', label: 'Final', value: 10 },
      ],
      ariaLabel: 'Con etapa en cero',
    },
  },
  { id: 'ocho-colores', props: { stages: eight, ariaLabel: 'Ocho etapas' } },
]
</script>

<template>
  <Story id="nebulafunnelchart" title="NebulaFunnelChart">
    <Variant v-for="variant in variants" :id="`nebulafunnelchart-${variant.id}`" :key="variant.id" :title="variant.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" locale="es" />
        <NebulaFunnelChart v-bind="variant.props" />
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
