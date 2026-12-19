<script setup lang="ts">
import NebulaAvatar from './NebulaAvatar.vue'
const estados = ['iniciales', 'tonos', 'tamano-propio']
</script>

<template>
  <Story id="nebulaavatar" title="NebulaAvatar">
    <Variant v-for="estado in estados" :id="`nebulaavatar-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <div class="story-row">
          <NebulaAvatar name="Ana Ruiz" />
          <NebulaAvatar name="Beto Díaz" :hue="20" />
          <NebulaAvatar name="Ceci Paz" :hue="260" :size="estado === 'tamano-propio' ? 56 : undefined" />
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
