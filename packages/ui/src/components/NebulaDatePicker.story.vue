<script setup lang="ts">
import { nextTick } from 'vue'
import { ref } from 'vue'
import NebulaDatePicker from './NebulaDatePicker.vue'
function abrir(el: unknown) {
  if (el) void nextTick(() => (el as HTMLElement).querySelector('button')?.click())
}
const estados = ['cerrado', 'con-valor', 'abierto', 'error', 'deshabilitado', 'hover', 'presionado', 'foco']
const fecha = ref('2026-03-10')
</script>

<template>
  <Story id="nebuladatepicker" title="NebulaDatePicker">
    <Variant v-for="estado in estados" :id="`nebuladatepicker-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <div :ref="estado === 'abierto' ? abrir : undefined">
          <NebulaDatePicker
            :model-value="estado === 'cerrado' || estado === 'abierto' ? '' : fecha"
            label="Entrega"
            today="2026-03-15"
            :error="estado === 'error' ? 'Elige una fecha' : undefined"
            :disabled="estado === 'deshabilitado'"
            @update:model-value="fecha = $event"
          />
        </div>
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
