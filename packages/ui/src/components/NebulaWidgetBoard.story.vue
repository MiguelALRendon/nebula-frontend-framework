<script setup lang="ts">
import { reactive } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaWidgetBoard from './NebulaWidgetBoard.vue'
import type { BoardWidget } from '../utils/gridLayout'

const base = (): BoardWidget[] => [
  { id: 'ventas', title: 'Ventas', x: 0, y: 0, w: 4, h: 2 },
  { id: 'gastos', title: 'Gastos', x: 4, y: 0, w: 4, h: 2 },
  { id: 'tareas', title: 'Tareas', x: 8, y: 0, w: 4, h: 3 },
  { id: 'agenda', title: 'Agenda', x: 0, y: 2, w: 8, h: 2 },
]
const hostile = (): BoardWidget[] => [
  { id: 'a', title: 'Encimado uno', x: 0, y: 0, w: 6, h: 2 },
  { id: 'b', title: 'Encimado dos', x: 3, y: 0, w: 6, h: 2 },
  { id: 'c', title: 'Fuera de la rejilla', x: 40, y: -3, w: 99, h: 2 },
  { id: 'd', title: 'Sin medidas', x: Number.NaN, y: Number.NaN, w: 0, h: 0 },
  { id: 'a', title: 'Id repetido', x: 0, y: 9, w: 2, h: 2 },
]
const long = (): BoardWidget[] => [
  { id: 'l1', title: 'Un título larguísimo '.repeat(6) + 'x'.repeat(80), x: 0, y: 0, w: 3, h: 2 },
  { id: 'l2', title: 'Ventas', x: 3, y: 0, w: 1, h: 1 },
  { id: 'l3', title: 'Tareas', x: 4, y: 0, w: 8, h: 2 },
]

const cases = [
  { id: 'vacio', widgets: [] as BoardWidget[], editing: false },
  { id: 'lectura', widgets: base(), editing: false },
  { id: 'edicion', widgets: base(), editing: true },
  { id: 'solapados', widgets: hostile(), editing: true },
  { id: 'ingles', widgets: base(), editing: true, locale: 'en' },
  { id: 'extremo', widgets: long(), editing: true },
] as const

const state = reactive<Record<string, { widgets: BoardWidget[]; editing: boolean }>>(
  Object.fromEntries(cases.map((item) => [item.id, { widgets: item.widgets, editing: item.editing }])),
)
</script>

<template>
  <Story id="nebulawidgetboard" title="NebulaWidgetBoard">
    <Variant v-for="item in cases" :id="`nebulawidgetboard-${item.id}`" :key="item.id" :title="item.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="'locale' in item ? item.locale : 'es'" />
        <NebulaWidgetBoard v-model="state[item.id].widgets" v-model:editing="state[item.id].editing" aria-label="Panel de control">
          <template v-for="widget in state[item.id].widgets" #[`widget-${widget.id}`] :key="widget.id">
            <p class="sample">Resumen de {{ widget.title || widget.id }}: 1,248 registros activos y 36 pendientes de revisión.</p>
          </template>
        </NebulaWidgetBoard>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 64rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.sample {
  margin: 0;
  color: var(--text-2);
  overflow-wrap: anywhere;
}
</style>
