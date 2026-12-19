<script setup lang="ts">
import { ref } from 'vue'
import NebulaSegmented from './NebulaSegmented.vue'
const estados = ['iconos', 'texto', 'hover', 'presionado', 'foco', 'deshabilitado', 'opcion-deshabilitada']
const opciones = [
  { value: 'a', label: 'Lista', icon: 'list' as const, textLabel: 'Lista' },
  { value: 'b', label: 'Tablero', icon: 'star' as const, textLabel: 'Tablero' },
]
const iconos = [
  { value: 'a', label: 'Lista', icon: 'list' as const },
  { value: 'b', label: 'Tablero', icon: 'star' as const },
]
const sinSegunda = opciones.map((o, i) => ({ ...o, disabled: i === 1 }))
const valor = ref('a')
</script>

<template>
  <Story id="nebulasegmented" title="NebulaSegmented">
    <Variant v-for="estado in estados" :id="`nebulasegmented-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaSegmented
          v-model="valor"
          :options="estado === 'iconos' ? iconos : estado === 'opcion-deshabilitada' ? sinSegunda : opciones"
          label="Vista"
          :disabled="estado === 'deshabilitado'"
        />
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
