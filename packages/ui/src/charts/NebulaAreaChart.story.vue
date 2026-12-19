<script setup lang="ts">
import NebulaAreaChart from './NebulaAreaChart.vue'
const estados = ['base', 'dos-series', 'vacia', 'un-punto', 'con-huecos']
const labels = ['ene', 'feb', 'mar', 'abr']
const datos = {
  base: { labels, series: [{ name: 'Ingresos', data: [10, 34, 20, 40] }] },
  'dos-series': {
    labels,
    series: [
      { name: 'Ingresos', data: [10, 34, 20, 40] },
      { name: 'Gastos', data: [5, 8, 12, 9] },
    ],
  },
  vacia: { labels: [] as string[], series: [{ name: 'Ingresos', data: [] as number[] }] },
  'un-punto': { labels: ['ene'], series: [{ name: 'Ingresos', data: [10] }] },
  'con-huecos': { labels, series: [{ name: 'Ingresos', data: [10, Number.NaN, 20, 40] }] },
} as Record<string, { labels: string[]; series: { name: string; data: number[] }[] }>
</script>

<template>
  <Story id="nebulaareachart" title="NebulaAreaChart">
    <Variant v-for="estado in estados" :id="`nebulaareachart-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaAreaChart :labels="datos[estado].labels" :series="datos[estado].series" unit="k" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--sp-4);
  width: min(100vw, 32rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
  overflow-wrap: anywhere;
}
.story-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--sp-4);
}
</style>
