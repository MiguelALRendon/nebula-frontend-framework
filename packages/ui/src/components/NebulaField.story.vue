<script setup lang="ts">
import { ref } from 'vue'
import NebulaField from './NebulaField.vue'
const estados = ['reposo', 'con-texto', 'error', 'exito', 'numero', 'deshabilitado', 'hover', 'presionado', 'foco']
const texto = ref('Ana')
const cifra = ref('1204.5')
</script>

<template>
  <Story id="nebulafield" title="NebulaField">
    <Variant v-for="estado in estados" :id="`nebulafield-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaField
          v-if="estado !== 'numero'"
          :model-value="estado === 'con-texto' ? texto : ''"
          label="Nombre"
          :error="estado === 'error' ? 'Obligatorio' : undefined"
          :success="estado === 'exito' ? 'Disponible' : undefined"
          :disabled="estado === 'deshabilitado'"
        />
        <NebulaField v-else v-model="cifra" label="Importe" type="number" />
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
