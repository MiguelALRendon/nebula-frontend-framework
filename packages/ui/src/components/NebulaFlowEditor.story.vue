<script setup lang="ts">
import { ref } from 'vue'
import NebulaFlowEditor from './NebulaFlowEditor.vue'
import NebulaProvider from './NebulaProvider.vue'
import { flowLoader } from '../utils/lazy/flow'
import type { FlowModel } from '../utils/flowTypes'

const STALLED = 'nebulafloweditor-cargando'
const FAILING = 'nebulafloweditor-error'
const load = flowLoader.load
flowLoader.load = () => {
  const variant = new URLSearchParams(window.location.search).get('variantId')
  if (variant === STALLED) return new Promise(() => undefined)
  if (variant === FAILING) return Promise.reject(new Error('sin red'))
  return load()
}

const flow = (): FlowModel => ({
  nodes: [
    { id: 'inicio', label: 'Solicitud', position: { x: 40, y: 40 } },
    { id: 'revision', label: 'Revisión', position: { x: 40, y: 180 } },
    { id: 'fin', label: 'Aprobada', position: { x: 40, y: 320 } },
  ],
  edges: [
    { id: 'e1', source: 'inicio', target: 'revision' },
    { id: 'e2', source: 'revision', target: 'fin' },
  ],
})
const english = (): FlowModel => ({
  nodes: flow().nodes.map((node, index) => ({ ...node, label: ['Request', 'Review', 'Approved'][index] })),
  edges: flow().edges,
})
const hostile = (): FlowModel => ({
  nodes: [
    { id: 'a', label: '<img src=x onerror=alert(1)>', position: { x: 40, y: 40 } },
    { id: 'b', label: 'x'.repeat(400), position: { x: 40, y: 200 } },
    { id: 'a', label: 'repetido', position: { x: 0, y: 0 } },
    { id: 'c', label: 'Lejos', position: { x: 1e12, y: -1e12 } },
  ],
  edges: [
    { id: 'e1', source: 'a', target: 'b' },
    { id: 'e2', source: 'a', target: 'a' },
    { id: 'e3', source: 'a', target: 'nada' },
    { id: 'e4', source: 'a', target: 'b' },
  ],
})
const many = (): FlowModel => ({
  nodes: Array.from({ length: 200 }, (_, index) => ({
    id: `n${index}`,
    label: `Nodo ${index + 1}`,
    position: { x: (index % 20) * 190, y: Math.floor(index / 20) * 100 },
  })),
  edges: Array.from({ length: 199 }, (_, index) => ({ id: `e${index}`, source: `n${index}`, target: `n${index + 1}` })),
})

const cases = [
  { id: 'vacio', value: { nodes: [], edges: [] } as FlowModel },
  { id: 'con-nodos', value: flow() },
  { id: 'solo-lectura', value: flow(), readonly: true },
  { id: 'cargando', value: flow() },
  { id: 'error', value: flow() },
  { id: 'ingles', value: english(), locale: 'en' },
  { id: 'extremo', value: hostile() },
  { id: 'muchas', value: many() },
] as const

const values = ref<Record<string, FlowModel>>(Object.fromEntries(cases.map((item) => [item.id, structuredClone(item.value)])))
</script>

<template>
  <Story id="nebulafloweditor" title="NebulaFlowEditor">
    <Variant v-for="item in cases" :id="`nebulafloweditor-${item.id}`" :key="item.id" :title="item.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="'locale' in item ? item.locale : 'es'" />
        <NebulaFlowEditor v-model="values[item.id]" label="Aprobación" :readonly="'readonly' in item" />
        <output class="log" data-testid="log">{{ values[item.id].nodes.length }} {{ values[item.id].edges.length }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 52rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.log {
  display: block;
  min-height: var(--sp-5);
  color: var(--text-2);
  font-size: var(--fs-xs);
}
</style>
