<script setup lang="ts">
import { storyColor } from '../utils/chartStoryColors'
import NebulaScatterChart from './NebulaScatterChart.vue'
import NebulaProvider from './NebulaProvider.vue'
const twelve = Array.from({ length: 12 }, (_, index) => ({
  id: `p${index}`,
  label: `Cliente ${index + 1}`,
  x: ((index * 7) % 13) * 10 + 5,
  y: ((index * 5) % 11) * 8 + 4,
  size: (index % 5) * 20 + 10,
  color: storyColor(index),
}))
const variants = [
  { id: 'vacio', props: { points: [], ariaLabel: 'Dispersión' } },
  { id: 'un-punto', props: { points: [{ id: 'a', x: 5, y: 5, label: 'Único' }], ariaLabel: 'Un punto' } },
  { id: 'doce-puntos', props: { points: twelve, ariaLabel: 'Doce clientes' } },
  {
    id: 'solapados',
    props: {
      points: [
        { id: 'a', x: 10, y: 10, size: 5, label: 'Primero' },
        { id: 'b', x: 10, y: 10, size: 50, label: 'Segundo' },
        { id: 'c', x: 11, y: 10, size: 20, label: 'Tercero' },
      ],
      ariaLabel: 'Puntos solapados',
    },
  },
]
</script>

<template>
  <Story id="nebulascatterchart" title="NebulaScatterChart">
    <Variant v-for="variant in variants" :id="`nebulascatterchart-${variant.id}`" :key="variant.id" :title="variant.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" locale="es" />
        <NebulaScatterChart v-bind="variant.props" />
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
