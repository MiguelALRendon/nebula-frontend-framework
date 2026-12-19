<script setup lang="ts">
import NebulaAvatarStack from './NebulaAvatarStack.vue'
const estados = ['tres', 'con-resto', 'tamano-propio']
const people = [{ name: 'Ana Ruiz' }, { name: 'Beto Díaz', hue: 20 }, { name: 'Ceci Paz', hue: 260 }, { name: 'Dani Sol' }, { name: 'Eva Luna' }]
</script>

<template>
  <Story id="nebulaavatarstack" title="NebulaAvatarStack">
    <Variant v-for="estado in estados" :id="`nebulaavatarstack-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaAvatarStack :people="estado === 'tres' ? people.slice(0, 3) : people" :size="estado === 'tamano-propio' ? 48 : undefined" />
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
