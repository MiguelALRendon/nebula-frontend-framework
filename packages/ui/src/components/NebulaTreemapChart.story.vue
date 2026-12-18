<script setup lang="ts">
import { storyColor } from '../utils/chartStoryColors'
import NebulaTreemapChart from './NebulaTreemapChart.vue'
import NebulaProvider from './NebulaProvider.vue'

const eight = Array.from({ length: 8 }, (_, index) => ({
  id: `n${index}`,
  label: `Área ${index + 1}`,
  value: 80 - index * 8,
  color: storyColor(index),
}))
const tree = [
  {
    id: 'ventas',
    label: 'Ventas',
    value: 60,
    children: [
      { id: 'ventas-a', label: 'Norte', value: 40 },
      { id: 'ventas-b', label: 'Sur', value: 20 },
    ],
  },
  { id: 'soporte', label: 'Soporte', value: 30 },
  { id: 'otros', label: 'Otros', value: 10 },
]
const variants = [
  { id: 'vacio', props: { nodes: [], ariaLabel: 'Presupuesto' } },
  { id: 'jerarquia', props: { nodes: tree, ariaLabel: 'Presupuesto por área' } },
  {
    id: 'minusculo',
    props: {
      nodes: [
        { id: 'a', label: 'Grande', value: 1000 },
        { id: 'b', label: 'Mediano', value: 120 },
        { id: 'c', label: 'Diminuto', value: 2 },
      ],
      ariaLabel: 'Con un valor diminuto',
    },
  },
  { id: 'ocho-colores', props: { nodes: eight, ariaLabel: 'Ocho áreas' } },
]
</script>

<template>
  <Story id="nebulatreemapchart" title="NebulaTreemapChart">
    <Variant v-for="variant in variants" :id="`nebulatreemapchart-${variant.id}`" :key="variant.id" :title="variant.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" locale="es" />
        <NebulaTreemapChart v-bind="variant.props" />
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
