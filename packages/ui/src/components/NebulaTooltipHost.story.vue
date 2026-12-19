<script setup lang="ts">
import NebulaProvider from './NebulaProvider.vue'
import NebulaButton from './NebulaButton.vue'
import { vTooltip } from '../utils/tooltip'
const estados = ['visible']
</script>

<template>
  <Story id="nebulatooltiphost" title="NebulaTooltipHost">
    <Variant v-for="estado in estados" :id="`nebulatooltiphost-${estado}`" :key="estado" :title="estado">
      <NebulaProvider :ambient="false" />
      <div data-testid="story-root" class="story-root">
        <NebulaButton v-tooltip="'Ayuda breve'" icon="info" label="Más información" />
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
