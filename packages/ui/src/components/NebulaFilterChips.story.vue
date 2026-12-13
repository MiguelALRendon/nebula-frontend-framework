<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaFilterChips, { type FilterChip } from './NebulaFilterChips.vue'

const all: FilterChip[] = [
  { id: 'estado', label: 'Estado', value: 'Activo' },
  { id: 'cliente', label: 'Cliente', value: 'Comercializadora e Importadora del Norte y del Pacífico Sociedad Anónima' },
  { id: 'importe', label: 'Importe', value: 'mayor que 1,000' },
  { id: 'fecha', label: 'Fecha', value: 'después del 01/11/2026' },
  { id: 'referencia', label: 'Referencia', value: 'PEDIDO-2026-000000000000000000000000000000123456' },
]
const estados = [
  { id: 'vacio', count: 0 },
  { id: 'uno', count: 1 },
  { id: 'cinco', count: 5 },
  { id: 'hover', count: 3 },
  { id: 'presionado', count: 3 },
  { id: 'foco', count: 3 },
]

const state = reactive(Object.fromEntries(estados.map(({ id, count }) => [id, all.slice(0, count)])))
const events = ref('')
function remove(id: string, filter: string) {
  state[id] = state[id].filter((item) => item.id !== filter)
  events.value = `remove:${filter}`
}
function clear(id: string) {
  state[id] = []
  events.value = 'clear'
}
</script>

<template>
  <Story id="nebulafilterchips" title="NebulaFilterChips">
    <Variant v-for="estado in estados" :id="`nebulafilterchips-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <p class="story-title">Pedidos</p>
        <NebulaFilterChips :filters="state[estado.id]" @remove="remove(estado.id, $event)" @clear="clear(estado.id)" />
        <output data-testid="events">{{ events }}</output>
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
output {
  display: block;
  margin-top: var(--sp-3);
  color: var(--text-2);
  font-size: var(--fs-sm);
}
</style>
