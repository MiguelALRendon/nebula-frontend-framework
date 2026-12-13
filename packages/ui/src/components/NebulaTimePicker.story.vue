<script setup lang="ts">
import { ref } from 'vue'
import NebulaTimePicker from './NebulaTimePicker.vue'

const estados = [
  { id: 'cerrado', value: '' },
  { id: 'con-valor', value: '14:30' },
  { id: 'hover', value: '14:30' },
  { id: 'presionado', value: '14:30' },
  { id: 'foco', value: '14:30' },
  { id: 'abierto', value: '14:30' },
  { id: 'abierto-con-limites', value: '10:00', min: '09:00', max: '17:30', step: 15 },
  { id: 'deshabilitado', value: '14:30', disabled: true },
  { id: 'al-pie', value: '', bottom: true },
]
const valores = ref<Record<string, string>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
</script>

<template>
  <Story id="nebulatimepicker" title="NebulaTimePicker">
    <Variant v-for="estado in estados" :id="`nebulatimepicker-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root" :class="{ 'is-bottom': estado.bottom }">
        <NebulaTimePicker
          v-model="valores[estado.id]"
          label="Hora de entrega"
          region="mx"
          :min="estado.min"
          :max="estado.max"
          :minute-step="estado.step"
          :disabled="estado.disabled"
        />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 22rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.story-root.is-bottom {
  position: fixed;
  left: 0;
  bottom: 0;
}
</style>
