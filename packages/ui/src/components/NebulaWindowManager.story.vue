<script setup lang="ts">
import { reactive } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaWindowManager, { type WindowSpec } from './NebulaWindowManager.vue'

const pedidos: WindowSpec[] = [
  { id: 'pedido', title: 'Pedido 1042', x: 0, y: 0 },
  { id: 'cliente', title: 'Cliente ficticio', x: 120, y: 80 },
  { id: 'entrega', title: 'Entrega del viernes', x: 240, y: 160 },
]
const estados = [
  { id: 'una', total: 1 },
  { id: 'tres', total: 3 },
  { id: 'activa', total: 2 },
  { id: 'vacio', total: 0 },
] as const
const nuevas = (total: number) => pedidos.slice(0, total).map((ventana) => ({ ...ventana }))
const ventanas = reactive<Record<string, WindowSpec[]>>(Object.fromEntries(estados.map((estado) => [estado.id, nuevas(estado.total)])))
const abrir = (id: string) => (ventanas[id] = nuevas(1))
</script>

<template>
  <Story id="nebulawindowmanager" title="NebulaWindowManager">
    <Variant v-for="estado in estados" :id="`nebulawindowmanager-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <NebulaButton @click="abrir(estado.id)">Abrir</NebulaButton>
        <div class="area">
          <NebulaWindowManager v-model:windows="ventanas[estado.id]">
            <template v-for="ventana in pedidos" :key="ventana.id" #[`window-${ventana.id}`]>
              <p>Contenido de ejemplo de la ventana, con texto suficiente para medir su contraste.</p>
            </template>
          </NebulaWindowManager>
        </div>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 48rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.area {
  height: 30rem;
  margin-top: var(--sp-4);
}
</style>
