<script setup lang="ts">
import { ref } from 'vue'
import NebulaDateTimePicker from './NebulaDateTimePicker.vue'

const estados = [
  { id: 'cerrado', value: '' },
  { id: 'con-valor', value: '2026-03-18T14:30' },
  { id: 'hover', value: '2026-03-18T14:30' },
  { id: 'presionado', value: '2026-03-18T14:30' },
  { id: 'foco', value: '2026-03-18T14:30' },
  { id: 'abierto', value: '2026-03-18T14:30' },
  { id: 'abierto-vacio', value: '' },
  { id: 'deshabilitado', value: '2026-03-18T14:30', disabled: true },
]
const valores = ref<Record<string, string>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
</script>

<template>
  <Story id="nebuladatetimepicker" title="NebulaDateTimePicker">
    <Variant v-for="estado in estados" :id="`nebuladatetimepicker-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaDateTimePicker v-model="valores[estado.id]" label="Entrega programada" today="2026-03-15" region="mx" :disabled="estado.disabled" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 26rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
