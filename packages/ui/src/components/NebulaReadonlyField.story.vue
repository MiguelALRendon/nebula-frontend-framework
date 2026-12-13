<script setup lang="ts">
import NebulaReadonlyField from './NebulaReadonlyField.vue'

interface Estado {
  id: string
  label: string
  value: string | number | Date | null
}

const estados: Estado[] = [
  { id: 'texto', label: 'Cliente', value: 'Comercializadora del Norte' },
  { id: 'importe', label: 'Importe', value: 1234.5 },
  { id: 'fecha', label: 'Fecha de alta', value: new Date(2026, 2, 5, 12) },
  { id: 'vacio', label: 'Observaciones', value: null },
]
</script>

<template>
  <Story id="nebulareadonlyfield" title="NebulaReadonlyField">
    <Variant v-for="estado in estados" :id="`nebulareadonlyfield-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaReadonlyField :label="estado.label" :value="estado.value" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 24rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
