<script setup lang="ts">
import { ref } from 'vue'
import NebulaGlassMenu from '../../src/components/NebulaGlassMenu.vue'
import { openMenu } from '../../src/stores/menu'

const elegido = ref('')
function abrir(event: MouseEvent): void {
  const caja = (event.currentTarget as HTMLElement).getBoundingClientRect()
  openMenu(
    [
      { label: 'Editar', action: () => (elegido.value = 'editar') },
      { label: 'Duplicar', action: () => (elegido.value = 'duplicar') },
    ],
    caja.left,
    caja.bottom,
    { title: 'Acciones' },
  )
}
</script>

<template>
  <Story id="menu-contextual" title="Menu contextual">
    <Variant id="menu-contextual-basico" title="basico">
      <div data-testid="story-root" class="story-root">
        <button type="button" @click="abrir">Abrir menú</button>
        <p data-testid="event-log">{{ elegido }}</p>
        <NebulaGlassMenu />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: 20rem;
  min-height: 16rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
