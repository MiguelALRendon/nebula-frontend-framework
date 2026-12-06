<script setup lang="ts">
import { ref } from 'vue'
import NebulaSlider from './NebulaSlider.vue'

const marcas = [{ value: 0, label: '0 %' }, { value: 25, label: '25 %' }, { value: 50, label: '50 %' }, { value: 75, label: '75 %' }, { value: 100, label: '100 %' }]
const estados = [
  { id: 'reposo', value: 40 },
  { id: 'hover', value: 40 },
  { id: 'presionado', value: 40 },
  { id: 'foco', value: 40 },
  { id: 'deshabilitado', value: 40, disabled: true },
  { id: 'con-marcas', value: 75, marks: marcas, step: 25 },
  { id: 'en-el-limite', value: 100 },
]
const valores = ref<Record<string, number>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
</script>

<template>
  <Story id="nebulaslider" title="NebulaSlider">
    <Variant v-for="estado in estados" :id="`nebulaslider-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaSlider
          v-model="valores[estado.id]"
          label="Descuento"
          show-value
          :marks="estado.marks"
          :step="estado.step"
          :disabled="estado.disabled"
        />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root { width: min(100vw, 28rem); padding: var(--sp-6); background: var(--bg); color: var(--text); }
</style>
