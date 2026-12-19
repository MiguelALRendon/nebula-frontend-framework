<script setup lang="ts">
import { nextTick } from 'vue'
import { ref } from 'vue'
import NebulaObjectPicker from './NebulaObjectPicker.vue'
function abrir(el: unknown) {
  if (el) void nextTick(() => (el as HTMLElement).querySelector('button')?.click())
}
const estados = ['vacio', 'con-valor', 'abierto', 'error', 'hover', 'presionado', 'foco', 'deshabilitado', 'deshabilitado-con-valor']
const items = [
  { id: 'a', title: 'Ana Ruiz', sub: 'Finanzas' },
  { id: 'b', title: 'Beto Díaz', sub: 'Ventas' },
  { id: 'c', title: 'Ceci Paz', sub: 'Soporte' },
]
const elegido = ref<string[]>(['b'])
const vacio = ref<string[]>([])
</script>

<template>
  <Story id="nebulaobjectpicker" title="NebulaObjectPicker">
    <Variant v-for="estado in estados" :id="`nebulaobjectpicker-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <div :ref="estado === 'abierto' ? abrir : undefined">
          <NebulaObjectPicker
            :model-value="['con-valor', 'deshabilitado-con-valor'].includes(estado) ? elegido : vacio"
            :items="items"
            label="Responsable"
            title="Elegir responsable"
            multiple
            :disabled="estado.startsWith('deshabilitado')"
            :error="estado === 'error' ? 'Obligatorio' : undefined"
            @update:model-value="elegido = $event"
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
