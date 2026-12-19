<script setup lang="ts">
import { nextTick } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import { openMenu } from '../stores/menu'
function abrir(el: unknown) {
  if (!el) return
  void nextTick(() =>
    openMenu(
      [
        { label: 'Abrir', icon: 'eye', hint: 'Enter' },
        { label: 'Duplicar', icon: 'copy', checked: true },
        { divider: true },
        { label: 'Eliminar', icon: 'trash', danger: true },
      ],
      24,
      24,
      { title: 'Acciones' },
    ),
  )
}
const estados = ['abierto']
</script>

<template>
  <Story id="nebulaglassmenu" title="NebulaGlassMenu">
    <Variant v-for="estado in estados" :id="`nebulaglassmenu-${estado}`" :key="estado" :title="estado">
      <NebulaProvider :ambient="false" />
      <div :ref="abrir" data-testid="story-root" class="story-root">
        <p>Menú abierto sobre la página</p>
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
