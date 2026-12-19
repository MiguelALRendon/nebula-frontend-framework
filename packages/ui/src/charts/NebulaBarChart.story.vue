<script setup lang="ts">
import NebulaBarChart from './NebulaBarChart.vue'
const estados = ['una-serie', 'dos-series', 'vacia', 'ceros', 'altura-propia', 'con-tabla']
const labels = ['L', 'M', 'X', 'J']
</script>

<template>
  <Story id="nebulabarchart" title="NebulaBarChart">
    <Variant v-for="estado in estados" :id="`nebulabarchart-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaBarChart
          :labels="estado === 'vacia' ? [] : labels"
          :a="estado === 'ceros' ? [0, 0, 0, 0] : [5, 9, 3, 7]"
          :b="['dos-series', 'con-tabla'].includes(estado) ? [4, 6, 8, 2] : undefined"
          a-name="Creadas"
          b-name="Hechas"
          :height="estado === 'altura-propia' ? 120 : undefined"
          :data-toggle="estado === 'con-tabla'"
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
