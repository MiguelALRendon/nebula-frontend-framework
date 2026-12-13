<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaOtpInput from './NebulaOtpInput.vue'

interface Estado {
  id: string
  value: string
  error?: string | boolean
  disabled?: boolean
}

const estados: Estado[] = [
  { id: 'vacio', value: '' },
  { id: 'hover', value: '' },
  { id: 'foco', value: '' },
  { id: 'parcial', value: '482' },
  { id: 'completo', value: '482913' },
  { id: 'error', value: '482913', error: true },
  { id: 'deshabilitado', value: '48', disabled: true },
]

const valores = ref<Record<string, string>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
const registros = reactive<Record<string, string[]>>({})
const anota = (id: string, texto: string): void => {
  registros[id] = [...(registros[id] ?? []), texto]
}
</script>

<template>
  <Story id="nebulaotpinput" title="NebulaOtpInput">
    <Variant v-for="estado in estados" :id="`nebulaotpinput-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaOtpInput
          v-model="valores[estado.id]"
          label="Código de verificación"
          :error="estado.error"
          :disabled="estado.disabled"
          @update:model-value="anota(estado.id, `update:${$event}`)"
          @complete="anota(estado.id, `complete:${$event}`)"
        />
        <ul data-testid="event-log" class="event-log">
          <li v-for="(entrada, indice) in registros[estado.id] ?? []" :key="indice">{{ entrada }}</li>
        </ul>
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
.event-log {
  margin: var(--sp-4) 0 0;
  padding: 0;
  list-style: none;
  font-size: var(--fs-xs);
  color: var(--text-2);
}
</style>
