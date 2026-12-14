<script setup lang="ts">
import NebulaSkeletonGroup from './NebulaSkeletonGroup.vue'
import NebulaProvider from './NebulaProvider.vue'

const estados = (['list', 'card', 'table', 'form'] as const).map((id) => ({ id, locale: 'es' as const }))
</script>

<template>
  <Story id="nebulaskeletongroup" title="NebulaSkeletonGroup">
    <Variant v-for="estado in estados" :id="`nebulaskeletongroup-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="estado.locale" />
        <NebulaSkeletonGroup :kind="estado.id" />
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
</style>
