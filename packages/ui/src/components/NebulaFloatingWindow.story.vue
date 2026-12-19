<script setup lang="ts">
import { reactive } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaFloatingWindow from './NebulaFloatingWindow.vue'

const estados = [
  { id: 'cerrado', inicial: false, pie: false },
  { id: 'abierto', inicial: true, pie: false },
  { id: 'con-pie', inicial: true, pie: true },
]
const abiertos = reactive<Record<string, boolean>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.inicial])))
</script>

<template>
  <Story id="nebulafloatingwindow" title="NebulaFloatingWindow">
    <Variant v-for="estado in estados" :id="`nebulafloatingwindow-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaButton @click="abiertos[estado.id] = true">Abrir</NebulaButton>
        <NebulaFloatingWindow v-model="abiertos[estado.id]" title="Selector de registros">
          <p>Contenido de ejemplo con texto suficiente para medir su contraste.</p>
          <template v-if="estado.pie" #footer>
            <NebulaButton variant="bordered" @click="abiertos[estado.id] = false">Cancelar</NebulaButton>
            <NebulaButton @click="abiertos[estado.id] = false">Aceptar</NebulaButton>
          </template>
        </NebulaFloatingWindow>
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
