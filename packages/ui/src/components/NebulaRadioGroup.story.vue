<script setup lang="ts">
import { ref } from 'vue'
import NebulaRadioGroup from './NebulaRadioGroup.vue'

const opciones = [
  { value: 'mensual', label: 'Mensual' },
  { value: 'trimestral', label: 'Trimestral' },
  { value: 'anual', label: 'Anual' },
]
const opcionesBloqueadas = [opciones[0], { ...opciones[1], disabled: true }, opciones[2]]

const estados = [
  { id: 'reposo', value: undefined },
  { id: 'seleccionado', value: 'trimestral' },
  { id: 'horizontal', value: 'mensual', orientation: 'horizontal' as const },
  { id: 'hover', value: undefined },
  { id: 'presionado', value: undefined },
  { id: 'foco', value: 'mensual' },
  { id: 'opcion-deshabilitada', value: 'mensual', options: opcionesBloqueadas },
  { id: 'deshabilitado', value: 'mensual', disabled: true },
]
const elegido = ref<Record<string, string | undefined>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
</script>

<template>
  <Story id="nebularadiogroup" title="NebulaRadioGroup">
    <Variant v-for="estado in estados" :id="`nebularadiogroup-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaRadioGroup
          v-model="elegido[estado.id]"
          legend="Periodicidad de facturación"
          :options="estado.options ?? opciones"
          :orientation="estado.orientation"
          :disabled="estado.disabled"
        />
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
