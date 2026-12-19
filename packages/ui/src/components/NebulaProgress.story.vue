<script setup lang="ts">
import NebulaProgress from './NebulaProgress.vue'
const estados = ['reposo', 'tonos', 'grueso', 'cero', 'cien']
</script>

<template>
  <Story id="nebulaprogress" title="NebulaProgress">
    <Variant v-for="estado in estados" :id="`nebulaprogress-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <template v-if="estado === 'tonos'">
          <NebulaProgress v-for="tone in ['primary', 'warning', 'error', 'success'] as const" :key="tone" :value="60" :tone="tone" :label="tone" />
        </template>
        <NebulaProgress v-else :value="estado === 'cero' ? 0 : estado === 'cien' ? 100 : 45" :thick="estado === 'grueso'" label="Avance" />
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
