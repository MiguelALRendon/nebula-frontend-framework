<script setup lang="ts">
import { ref } from 'vue'
import NebulaTextarea from './NebulaTextarea.vue'

const estados = [
  { id: 'vacio', value: '', maxlength: 200 },
  { id: 'con-texto', value: 'Entrega en la puerta lateral.\nLlamar antes de llegar.', maxlength: 200 },
  { id: 'hover', value: '', maxlength: 200 },
  { id: 'presionado', value: '', maxlength: 200 },
  { id: 'foco', value: '', maxlength: 200 },
  { id: 'limite-cercano', value: 'abcdefghi', maxlength: 10 },
  { id: 'limite-alcanzado', value: 'abcdefghij', maxlength: 10 },
  { id: 'error', value: '', maxlength: 200, error: 'Las notas son obligatorias' },
  { id: 'deshabilitado', value: 'Sin cambios', maxlength: 200, disabled: true },
  { id: 'maximo-filas', value: '', maxlength: undefined, maxRows: 5 },
  { id: 'sin-autoajuste', value: '', maxlength: undefined, autosize: false },
]
const valores = ref<Record<string, string>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
</script>

<template>
  <Story id="nebulatextarea" title="NebulaTextarea">
    <Variant v-for="estado in estados" :id="`nebulatextarea-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaTextarea
          v-model="valores[estado.id]"
          label="Notas"
          :maxlength="estado.maxlength"
          :max-rows="estado.maxRows"
          :autosize="estado.autosize"
          :error="estado.error"
          :disabled="estado.disabled"
        />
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
