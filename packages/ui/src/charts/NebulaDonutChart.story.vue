<script setup lang="ts">
import NebulaDonutChart from './NebulaDonutChart.vue'
const estados = ['base', 'colores-propios', 'sin-datos', 'total-cero']
const items = [
  { label: 'Activos', value: 30 },
  { label: 'Pausados', value: 10 },
  { label: 'Cerrados', value: 6 },
]
const propios = [
  { label: 'Activos', value: 30, color: 'var(--success-ic)' },
  { label: 'Pausados', value: 10, color: 'var(--warning-ic)' },
]
const ceros = [
  { label: 'A', value: 0 },
  { label: 'B', value: 0 },
]
</script>

<template>
  <Story id="nebuladonutchart" title="NebulaDonutChart">
    <Variant v-for="estado in estados" :id="`nebuladonutchart-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaDonutChart
          :items="estado === 'sin-datos' ? [] : estado === 'total-cero' ? ceros : estado === 'colores-propios' ? propios : items"
          center="46"
          sub="total"
        />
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
