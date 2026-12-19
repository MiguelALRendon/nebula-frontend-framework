<script setup lang="ts">
import { nextTick } from 'vue'
import { ref } from 'vue'
import NebulaSelect from './NebulaSelect.vue'
function abrir(el: unknown) {
  if (el) void nextTick(() => (el as HTMLElement).querySelector('button')?.click())
}
const estados = ['cerrado', 'con-valor', 'abierto', 'error', 'deshabilitado', 'hover', 'presionado', 'foco']
const opciones = [
  { value: 'a', label: 'Alfa' },
  { value: 'b', label: 'Beta', icon: 'star' as const },
  { value: 'c', label: 'Gama', hint: 'Tercera' },
]
const valor = ref('b')
</script>

<template>
  <Story id="nebulaselect" title="NebulaSelect">
    <Variant v-for="estado in estados" :id="`nebulaselect-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <div :ref="estado === 'abierto' ? abrir : undefined">
          <NebulaSelect
            :model-value="estado === 'cerrado' || estado === 'abierto' ? undefined : valor"
            :options="opciones"
            label="Letra"
            :error="estado === 'error' ? 'Elige una' : undefined"
            :disabled="estado === 'deshabilitado'"
            @update:model-value="valor = $event"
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
