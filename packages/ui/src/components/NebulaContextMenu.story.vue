<script setup lang="ts">
import { ref } from 'vue'
import NebulaContextMenu from './NebulaContextMenu.vue'
import NebulaProvider from './NebulaProvider.vue'

const estados = [
  { id: 'reposo', disabled: false },
  { id: 'con-items', disabled: false },
  { id: 'deshabilitado', disabled: true },
]
const elegido = ref('')
const items = () => [
  { label: 'Editar', icon: 'edit' as const, action: () => (elegido.value = 'editar') },
  { label: 'Duplicar', icon: 'copy' as const, action: () => (elegido.value = 'duplicar') },
  { divider: true },
  { label: 'Eliminar', icon: 'trash' as const, danger: true, action: () => (elegido.value = 'eliminar') },
]
</script>

<template>
  <Story id="nebulacontextmenu" title="NebulaContextMenu">
    <Variant v-for="estado in estados" :id="`nebulacontextmenu-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <NebulaContextMenu :items="items" :disabled="estado.disabled">
          <p class="area">Clic derecho o tecla de menú</p>
        </NebulaContextMenu>
        <output data-testid="chosen">{{ elegido }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 24rem);
  min-height: 20rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.area {
  padding: var(--sp-7);
  border-radius: var(--r-md);
  background: var(--card);
  box-shadow: var(--card-shadow);
  text-align: center;
}
</style>
