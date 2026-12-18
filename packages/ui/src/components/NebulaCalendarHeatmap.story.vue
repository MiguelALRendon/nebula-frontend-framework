<script setup lang="ts">
import { storyColor } from '../utils/chartStoryColors'
import NebulaCalendarHeatmap from './NebulaCalendarHeatmap.vue'
import NebulaProvider from './NebulaProvider.vue'

const daysOf = (year: number, step: number) =>
  Array.from({ length: 366 }, (_, index) => new Date(year, 0, 1 + index, 12))
    .filter((date) => date.getFullYear() === year && date.getDate() % step === 0)
    .map((date) => ({
      date: `${year}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      value: (date.getDate() * 3 + date.getMonth()) % 17,
    }))
const colored = daysOf(2025, 5).map((day, index) => ({ ...day, color: storyColor(index % 8) }))
const variants = [
  { id: 'sin-datos', props: { year: 2025, days: [], ariaLabel: 'Actividad' } },
  { id: 'bisiesto', props: { year: 2024, days: daysOf(2024, 3), ariaLabel: 'Actividad 2024' } },
  { id: 'anual', props: { year: 2025, days: daysOf(2025, 2), ariaLabel: 'Actividad 2025' } },
  { id: 'region-us', props: { year: 2025, days: daysOf(2025, 4), region: 'us', ariaLabel: 'Activity 2025' } },
  { id: 'ocho-colores', props: { year: 2025, days: colored, ariaLabel: 'Ocho colores' } },
]
</script>

<template>
  <Story id="nebulacalendarheatmap" title="NebulaCalendarHeatmap">
    <Variant v-for="variant in variants" :id="`nebulacalendarheatmap-${variant.id}`" :key="variant.id" :title="variant.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" locale="es" />
        <NebulaCalendarHeatmap v-bind="variant.props" />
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
