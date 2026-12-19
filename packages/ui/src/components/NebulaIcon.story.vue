<script setup lang="ts">
import NebulaIcon from './NebulaIcon.vue'
const estados = ['reposo', 'relleno', 'tamanos']
</script>

<template>
  <Story id="nebulaicon" title="NebulaIcon">
    <Variant v-for="estado in estados" :id="`nebulaicon-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <div class="story-row">
          <NebulaIcon name="check" />
          <NebulaIcon name="warning" :filled="estado === 'relleno'" />
          <template v-if="estado === 'tamanos'"><NebulaIcon name="star" :size="14" /><NebulaIcon name="star" :size="32" :stroke="3" /></template>
        </div>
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
