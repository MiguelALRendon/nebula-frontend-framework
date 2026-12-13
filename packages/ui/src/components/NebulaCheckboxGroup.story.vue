<script setup lang="ts">
import { ref } from 'vue'
import NebulaCheckboxGroup from './NebulaCheckboxGroup.vue'

const opciones = [
  { value: 'leer', label: 'Consultar' },
  { value: 'editar', label: 'Editar' },
  { value: 'borrar', label: 'Eliminar' },
]
const opcionesBloqueadas = [opciones[0], { ...opciones[1], disabled: true }, opciones[2]]

const estados = [
  { id: 'reposo', value: [] as string[] },
  { id: 'parcial', value: ['leer'] },
  { id: 'completo', value: ['leer', 'editar', 'borrar'] },
  { id: 'hover', value: [] as string[] },
  { id: 'presionado', value: [] as string[] },
  { id: 'foco', value: ['leer'] },
  { id: 'opcion-deshabilitada', value: ['leer'], options: opcionesBloqueadas },
  { id: 'deshabilitado', value: ['leer'], disabled: true },
]
const elegido = ref<Record<string, string[]>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
</script>

<template>
  <Story id="nebulacheckboxgroup" title="NebulaCheckboxGroup">
    <Variant v-for="estado in estados" :id="`nebulacheckboxgroup-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaCheckboxGroup v-model="elegido[estado.id]" legend="Permisos del rol" :options="estado.options ?? opciones" :disabled="estado.disabled" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
