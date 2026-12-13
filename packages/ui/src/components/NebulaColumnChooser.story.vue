<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaColumnChooser from './NebulaColumnChooser.vue'
import type { ColumnChoice } from '../utils/columns'

const names = [
  'Folio',
  'Cliente',
  'Importe',
  'Estado',
  'Responsable',
  'Fecha de creación',
  'Fecha de vencimiento',
  'Sucursal',
  'Canal de venta',
  'Moneda',
  'Observaciones internas del pedido',
  'Etiquetas',
]
const build = (count: number): ColumnChoice[] =>
  names.slice(0, count).map((label, index) => ({ key: `c${index}`, label, visible: index !== 3, locked: count > 1 && index === 0 }))

const estados = [
  { id: 'una', count: 1 },
  { id: 'cuatro', count: 4 },
  { id: 'doce', count: 12 },
  { id: 'hover', count: 4 },
  { id: 'presionado', count: 4 },
  { id: 'foco', count: 4 },
]

const state = reactive(Object.fromEntries(estados.map(({ id, count }) => [id, build(count)])))
const events = ref('')
const note = (name: string, detail: unknown) => (events.value = `${name}:${JSON.stringify(detail)}`)
function reset(id: string, count: number) {
  state[id] = build(count)
  note('reset', count)
}
</script>

<template>
  <Story id="nebulacolumnchooser" title="NebulaColumnChooser">
    <Variant v-for="estado in estados" :id="`nebulacolumnchooser-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaColumnChooser v-model:columns="state[estado.id]" @change="note('change', $event)" @reset="reset(estado.id, estado.count)" />
        <output data-testid="events">{{ events }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 28rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
output {
  display: block;
  margin-top: var(--sp-3);
  color: var(--text-2);
  font-size: var(--fs-sm);
  overflow-wrap: anywhere;
}
</style>
