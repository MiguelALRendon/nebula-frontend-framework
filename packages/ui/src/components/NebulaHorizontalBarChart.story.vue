<script setup lang="ts">
import { storyColor } from '../utils/chartStoryColors'
import NebulaHorizontalBarChart from './NebulaHorizontalBarChart.vue'
import NebulaProvider from './NebulaProvider.vue'

const regions = [
  { id: 'n', label: 'Norte', value: 320 },
  { id: 's', label: 'Sur', value: 910 },
  { id: 'e', label: 'Este', value: 540 },
  { id: 'o', label: 'Oeste', value: 780 },
]
const eight = Array.from({ length: 8 }, (_, index) => ({
  id: `i${index}`,
  label: `Elemento ${index + 1}`,
  value: (index + 1) * 11,
  color: storyColor(index),
}))
const variants = [
  { id: 'vacio', props: { items: [], ariaLabel: 'Ranking de ventas' } },
  { id: 'ranking', props: { items: regions, sort: 'desc' as const, ariaLabel: 'Ranking de ventas' } },
  { id: 'ascendente', props: { items: regions, sort: 'asc' as const, ariaLabel: 'Ranking de ventas' } },
  { id: 'ocho-colores', props: { items: eight, ariaLabel: 'Ocho colores' } },
  {
    id: 'largo',
    props: {
      items: [
        { id: 'l', label: 'EtiquetaMuyLargaSinEspaciosParaProbarDesborde', value: 12 },
        { id: 'c', label: 'Corta', value: 3 },
      ],
      ariaLabel: 'Textos largos',
    },
  },
]
</script>

<template>
  <Story id="nebulahorizontalbarchart" title="NebulaHorizontalBarChart">
    <Variant v-for="variant in variants" :id="`nebulahorizontalbarchart-${variant.id}`" :key="variant.id" :title="variant.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" locale="es" />
        <NebulaHorizontalBarChart v-bind="variant.props" />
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
