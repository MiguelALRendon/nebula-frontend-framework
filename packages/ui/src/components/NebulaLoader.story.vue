<script setup lang="ts">
import NebulaLoader from './NebulaLoader.vue'
import NebulaProvider from './NebulaProvider.vue'
const estados = ['cargando', 'estatico', 'tamano-propio']
</script>

<template>
  <Story id="nebulaloader" title="NebulaLoader">
    <Variant v-for="estado in estados" :id="`nebulaloader-${estado}`" :key="estado" :title="estado">
      <NebulaProvider :ambient="false" />
      <div data-testid="story-root" class="story-root">
        <NebulaLoader :mode="estado === 'estatico' ? 'static' : 'loading'" :size="estado === 'tamano-propio' ? 72 : undefined" />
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
