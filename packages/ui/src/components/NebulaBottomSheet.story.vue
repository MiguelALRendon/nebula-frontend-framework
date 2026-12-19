<script setup lang="ts">
import { reactive } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaBottomSheet from './NebulaBottomSheet.vue'
import NebulaProvider from './NebulaProvider.vue'

const estados = [
  { id: 'cerrado', inicial: false, pie: false },
  { id: 'abierto', inicial: true, pie: false },
  { id: 'con-pie', inicial: true, pie: true },
] as const
const abiertos = reactive<Record<string, boolean>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.inicial])))
const cerrar = (id: string) => (abiertos[id] = false)
</script>

<template>
  <Story id="nebulabottomsheet" title="NebulaBottomSheet">
    <Variant v-for="estado in estados" :id="`nebulabottomsheet-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <NebulaButton @click="abiertos[estado.id] = true">Abrir</NebulaButton>
        <NebulaBottomSheet v-model="abiertos[estado.id]" title="Opciones del pedido">
          <p>Contenido de ejemplo con texto suficiente para medir su contraste.</p>
          <template v-if="estado.pie" #footer>
            <NebulaButton variant="bordered" @click="cerrar(estado.id)">Cancelar</NebulaButton>
            <NebulaButton @click="cerrar(estado.id)">Aceptar</NebulaButton>
          </template>
        </NebulaBottomSheet>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 24rem);
  min-height: 16rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
