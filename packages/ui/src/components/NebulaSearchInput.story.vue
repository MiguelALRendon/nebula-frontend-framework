<script setup lang="ts">
import { ref } from 'vue'
import NebulaSearchInput from './NebulaSearchInput.vue'

const estados = [
  { id: 'vacio', value: '' },
  { id: 'con-texto', value: 'Distribuidora Norte' },
  { id: 'hover', value: '' },
  { id: 'presionado', value: 'Distribuidora Norte' },
  { id: 'foco', value: '' },
  { id: 'deshabilitado', value: '', disabled: true },
]
const valores = ref<Record<string, string>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
</script>

<template>
  <Story id="nebulasearchinput" title="NebulaSearchInput">
    <Variant v-for="estado in estados" :id="`nebulasearchinput-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaSearchInput v-model="valores[estado.id]" label="Buscar clientes" :disabled="estado.disabled" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 24rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
