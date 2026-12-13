<script setup lang="ts">
import { ref } from 'vue'
import NebulaRadio from './NebulaRadio.vue'

const estados = [
  { id: 'reposo', selected: false },
  { id: 'seleccionado', selected: true },
  { id: 'hover', selected: false },
  { id: 'presionado', selected: false },
  { id: 'foco', selected: false },
  { id: 'deshabilitado', selected: false, disabled: true },
  { id: 'deshabilitado-seleccionado', selected: true, disabled: true },
]
const elegido = ref<Record<string, string | undefined>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.selected ? 'a' : undefined])))
</script>

<template>
  <Story id="nebularadio" title="NebulaRadio">
    <Variant v-for="estado in estados" :id="`nebularadio-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaRadio v-model="elegido[estado.id]" value="a" label="Factura electrónica" :disabled="estado.disabled" />
        <NebulaRadio v-model="elegido[estado.id]" value="b" label="Nota de crédito" :disabled="estado.disabled" />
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
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
