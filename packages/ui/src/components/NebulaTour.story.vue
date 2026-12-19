<script setup lang="ts">
import { reactive } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaTour, { type TourStep } from './NebulaTour.vue'

const pasos = (id: string): TourStep[] => [
  { target: `#${id}-alta`, title: 'Alta de pedidos', text: 'Aquí se captura un pedido nuevo.' },
  { target: `#${id}-filtros`, title: 'Filtros', text: 'Acota la lista por cliente o por fecha.' },
  { target: `#${id}-resumen`, title: 'Resumen', text: 'El total del periodo se actualiza solo.' },
]
const estados = [
  { id: 'cerrado', abierto: false, paso: 0 },
  { id: 'primero', abierto: true, paso: 0 },
  { id: 'intermedio', abierto: true, paso: 1 },
  { id: 'ultimo', abierto: true, paso: 2 },
  { id: 'ausente', abierto: true, paso: 0 },
  { id: 'grande', abierto: true, paso: 0 },
] as const
const abiertos = reactive<Record<string, boolean>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.abierto])))
const indices = reactive<Record<string, number>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.paso])))
const recorrido = (id: string): TourStep[] =>
  id === 'ausente' ? [{ target: '#no-existe', title: 'Sin elemento', text: 'No se muestra.' }, ...pasos(id)] : pasos(id)

function abrir(id: string): void {
  indices[id] = 0
  abiertos[id] = true
}
</script>

<template>
  <Story id="nebulatour" title="NebulaTour">
    <Variant v-for="estado in estados" :id="`nebulatour-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <NebulaButton @click="abrir(estado.id)">Abrir</NebulaButton>
        <div :id="`${estado.id}-alta`" class="zona" :class="{ grande: estado.id === 'grande' }">Alta de pedidos</div>
        <div :id="`${estado.id}-filtros`" class="zona">Filtros</div>
        <div :id="`${estado.id}-resumen`" class="zona">Resumen</div>
        <NebulaTour v-model="abiertos[estado.id]" v-model:index="indices[estado.id]" :steps="recorrido(estado.id)" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 40rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.zona {
  margin-top: var(--sp-6);
  padding: var(--sp-5);
  border-radius: var(--r-md);
  background: var(--card);
  box-shadow: var(--card-shadow);
}
.grande {
  height: 90vh;
}
</style>
