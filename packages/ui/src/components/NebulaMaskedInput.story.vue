<script setup lang="ts">
import { ref } from 'vue'
import NebulaMaskedInput from './NebulaMaskedInput.vue'

interface Exposed {
  validate: () => void
}
interface Mounted {
  component: { exposed: Exposed | null } | null
}

const estados = [
  { id: 'vacio', value: '' },
  { id: 'parcial', value: '551-234' },
  { id: 'invalido', value: '551-234', validate: true },
  { id: 'clabe-invalida', value: '032180000118359718', mask: 'clabe', validate: true },
  { id: 'completo', value: '551-234-5678', validate: true },
  { id: 'hover', value: '551-234-5678' },
  { id: 'presionado', value: '551-234-5678' },
  { id: 'foco', value: '551-234-5678' },
  { id: 'deshabilitado', value: '551-234-5678', disabled: true },
]
const valores = ref<Record<string, string>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
const onMounted = (vnode: Mounted, validate?: boolean): void => {
  if (validate) vnode.component?.exposed?.validate()
}
</script>

<template>
  <Story id="nebulamaskedinput" title="NebulaMaskedInput">
    <Variant v-for="estado in estados" :id="`nebulamaskedinput-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaMaskedInput
          v-model="valores[estado.id]"
          :label="estado.mask === 'clabe' ? 'CLABE' : 'Teléfono'"
          :mask="estado.mask ?? 'phone'"
          :disabled="estado.disabled"
          hint="Se valida al salir del campo"
          @vue:mounted="onMounted($event as unknown as Mounted, estado.validate)"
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
