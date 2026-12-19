<script setup lang="ts">
import NebulaSparkline from './NebulaSparkline.vue'
const estados = ['base', 'sube', 'baja', 'constante', 'un-punto']
</script>

<template>
  <Story id="nebulasparkline" title="NebulaSparkline">
    <Variant v-for="estado in estados" :id="`nebulasparkline-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaSparkline
          :data="estado === 'constante' ? [7, 7, 7] : estado === 'un-punto' ? [4] : [12, 18, 15, 22, 30, 28]"
          :tone="estado === 'sube' ? 'up' : estado === 'baja' ? 'down' : undefined"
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
