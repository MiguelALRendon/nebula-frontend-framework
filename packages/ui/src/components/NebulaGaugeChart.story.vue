<script setup lang="ts">
import { storyColor } from '../utils/chartStoryColors'
import NebulaGaugeChart from './NebulaGaugeChart.vue'
import NebulaProvider from './NebulaProvider.vue'

const levels = [
  { upTo: 40, label: 'Crítico', status: 'vencido' },
  { upTo: 70, label: 'Atención', status: 'por-vencer' },
  { upTo: 100, label: 'Bien', status: 'aprobado' },
]
const eightLevels = Array.from({ length: 8 }, (_, index) => ({ upTo: (index + 1) * 10, label: `Tramo ${index + 1}`, color: storyColor(index) }))
const variants = [
  { id: 'sin-umbrales', props: { value: 40, ariaLabel: 'Avance' } },
  { id: 'umbrales', props: { value: 55, target: 80, thresholds: levels, ariaLabel: 'Avance del mes' } },
  { id: 'fuera-de-rango', props: { value: 250, thresholds: levels, ariaLabel: 'Avance del mes' } },
  { id: 'ocho-colores', props: { value: 35, max: 80, thresholds: eightLevels, ariaLabel: 'Ocho tramos' } },
]
</script>

<template>
  <Story id="nebulagaugechart" title="NebulaGaugeChart">
    <Variant v-for="variant in variants" :id="`nebulagaugechart-${variant.id}`" :key="variant.id" :title="variant.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" locale="es" />
        <NebulaGaugeChart v-bind="variant.props" />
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
