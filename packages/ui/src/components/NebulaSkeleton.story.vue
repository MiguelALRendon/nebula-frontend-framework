<script setup lang="ts">
import NebulaSkeleton from './NebulaSkeleton.vue'
const estados = ['reposo', 'tamanos']
</script>

<template>
  <Story id="nebulaskeleton" title="NebulaSkeleton">
    <Variant v-for="estado in estados" :id="`nebulaskeleton-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaSkeleton />
        <NebulaSkeleton v-if="estado === 'tamanos'" w="50%" h="32px" r="12px" />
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
