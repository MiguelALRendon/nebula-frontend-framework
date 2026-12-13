<script setup lang="ts">
import { ref } from 'vue'
import NebulaPasswordInput from './NebulaPasswordInput.vue'

const estados = [
  { id: 'oculta', value: 'Abcd1234' },
  { id: 'visible', value: 'Abcd1234' },
  { id: 'nivel-0', value: 'abc' },
  { id: 'nivel-1', value: 'abcdefgh' },
  { id: 'nivel-2', value: 'abcd1234' },
  { id: 'nivel-3', value: 'Abcd1234' },
  { id: 'nivel-4', value: 'Tr0ub4dor&3xyz' },
  { id: 'vacio', value: '' },
  { id: 'hover', value: 'Abcd1234' },
  { id: 'presionado', value: 'Abcd1234' },
  { id: 'foco', value: 'Abcd1234' },
  { id: 'deshabilitado', value: 'Abcd1234', disabled: true },
]
const valores = ref<Record<string, string>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
</script>

<template>
  <Story id="nebulapasswordinput" title="NebulaPasswordInput">
    <Variant v-for="estado in estados" :id="`nebulapasswordinput-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaPasswordInput v-model="valores[estado.id]" label="Contraseña" :disabled="estado.disabled" hint="Usa letras, números y símbolos" />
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
