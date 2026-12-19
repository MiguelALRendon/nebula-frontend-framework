<script setup lang="ts">
import { ref } from 'vue'
import NebulaSwitch from './NebulaSwitch.vue'
const estados = ['apagado', 'encendido', 'deshabilitado', 'hover', 'presionado', 'foco']
const on = ref<Record<string, boolean>>({ apagado: false, encendido: true, deshabilitado: false, hover: false, presionado: false, foco: false })
</script>

<template>
  <Story id="nebulaswitch" title="NebulaSwitch">
    <Variant v-for="estado in estados" :id="`nebulaswitch-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaSwitch v-model="on[estado]" label="Notificaciones" :disabled="estado === 'deshabilitado'" />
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
