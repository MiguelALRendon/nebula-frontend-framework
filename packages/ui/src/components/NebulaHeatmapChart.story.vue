<script setup lang="ts">
import { storyColor } from '../utils/chartStoryColors'
import NebulaHeatmapChart from './NebulaHeatmapChart.vue'
import NebulaProvider from './NebulaProvider.vue'

const rows = ['Lunes', 'Martes', 'Miércoles']
const cols = ['Mañana', 'Tarde', 'Noche', 'Madrugada']
const eight = Array.from({ length: 8 }, (_, index) => storyColor(index))
const variants = [
  { id: 'vacio', props: { rows: [], cols: [], values: [], ariaLabel: 'Actividad' } },
  {
    id: 'matriz',
    props: {
      rows,
      cols,
      values: [
        [3, 8, 1, 0],
        [5, 13, 9, 2],
        [1, 4, 21, 6],
      ],
      ariaLabel: 'Actividad por turno',
    },
  },
  {
    id: 'con-nulos',
    props: {
      rows,
      cols,
      values: [
        [3, null, 1, 0],
        [null, 13, 9, null],
        [1, 4, null, 6],
      ],
      ariaLabel: 'Actividad con huecos',
    },
  },
  {
    id: 'iguales',
    props: {
      rows: rows.slice(0, 2),
      cols: cols.slice(0, 2),
      values: [
        [5, 5],
        [5, 5],
      ],
      ariaLabel: 'Valores iguales',
    },
  },
  { id: 'una-celda', props: { rows: ['Única'], cols: ['Total'], values: [[42]], ariaLabel: 'Una celda' } },
  {
    id: 'ocho-colores',
    props: {
      rows: ['A', 'B'],
      cols: ['1', '2', '3', '4'],
      values: [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
      ],
      cellColors: [eight.slice(0, 4), eight.slice(4)],
      ariaLabel: 'Ocho colores',
    },
  },
]
</script>

<template>
  <Story id="nebulaheatmapchart" title="NebulaHeatmapChart">
    <Variant v-for="variant in variants" :id="`nebulaheatmapchart-${variant.id}`" :key="variant.id" :title="variant.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" locale="es" />
        <NebulaHeatmapChart v-bind="variant.props" />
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
