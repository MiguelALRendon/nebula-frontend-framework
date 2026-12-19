<script setup lang="ts">
import { ref } from 'vue'
import NebulaCheckbox from './NebulaCheckbox.vue'
const estados = ['reposo', 'marcado', 'indeterminado', 'hover', 'presionado', 'foco', 'deshabilitado', 'deshabilitado-marcado']
const on = ref<Record<string, boolean>>({
  reposo: false,
  marcado: true,
  indeterminado: false,
  hover: false,
  presionado: false,
  foco: false,
  deshabilitado: false,
  'deshabilitado-marcado': true,
})
</script>

<template>
  <Story id="nebulacheckbox" title="NebulaCheckbox">
    <Variant v-for="estado in estados" :id="`nebulacheckbox-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaCheckbox v-model="on[estado]" label="Aceptar" :indeterminate="estado === 'indeterminado'" :disabled="estado.startsWith('deshabilitado')" />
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
