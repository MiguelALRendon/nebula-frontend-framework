<script lang="ts">
import { registerHotkey } from '../utils/hotkeys'

registerHotkey({ keys: 'Ctrl+K', label: 'Buscar registros' })
registerHotkey({ keys: 'Shift+Alt+N', label: 'Crear un pedido', scope: 'Pedidos' })
</script>

<script setup lang="ts">
import { reactive } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaHotkeysHelp from './NebulaHotkeysHelp.vue'
import NebulaProvider from './NebulaProvider.vue'

const estados = [
  { id: 'cerrado', inicial: false, items: undefined },
  { id: 'con-atajos', inicial: true, items: undefined },
  { id: 'sin-atajos', inicial: true, items: [] },
]
const abiertos = reactive<Record<string, boolean>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.inicial])))
</script>

<template>
  <Story id="nebulahotkeyshelp" title="NebulaHotkeysHelp">
    <Variant v-for="estado in estados" :id="`nebulahotkeyshelp-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <NebulaButton @click="abiertos[estado.id] = true">Abrir</NebulaButton>
        <NebulaHotkeysHelp v-model="abiertos[estado.id]" :items="estado.items" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 24rem);
  min-height: 16rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
