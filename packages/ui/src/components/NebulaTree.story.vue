<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaTree, { type TreeNode } from './NebulaTree.vue'

const cuentas: TreeNode[] = [
  {
    id: '1',
    label: 'Activo',
    children: [
      {
        id: '11',
        label: 'Activo circulante',
        children: [
          { id: '1101', label: 'Caja' },
          { id: '1102', label: 'Bancos nacionales en moneda extranjera y cuentas de inversión a la vista' },
        ],
      },
      { id: '12', label: 'Activo fijo', disabled: true },
    ],
  },
  { id: '2', label: 'Pasivo', children: [{ id: '21', label: 'Proveedores' }] },
  { id: '3', label: 'Capital' },
]
const remotas: TreeNode[] = [{ id: '4', label: 'Ingresos', hasChildren: true }]
const hijos: TreeNode[] = [
  { id: '41', label: 'Ventas' },
  { id: '42', label: 'Servicios' },
]

const later = () => new Promise<TreeNode[]>((resolve) => setTimeout(() => resolve(hijos), 800))
const never = () => new Promise<TreeNode[]>(() => undefined)
let attempts = 0
const flaky = () => (attempts++ ? Promise.resolve(hijos) : Promise.reject(new Error('sin red')))

const estados = [
  { id: 'colapsado', nodes: cuentas },
  { id: 'expandido', nodes: cuentas, expanded: ['1', '11'] },
  { id: 'seleccionado', nodes: cuentas, expanded: ['1', '11'], chosen: '1101' },
  { id: 'hover', nodes: cuentas, expanded: ['1'] },
  { id: 'foco', nodes: cuentas, expanded: ['1'] },
  { id: 'deshabilitado', nodes: cuentas, expanded: ['1'] },
  { id: 'diferida', nodes: remotas, load: later },
  { id: 'cargando', nodes: remotas, expanded: ['4'], load: never },
  { id: 'error', nodes: remotas, load: flaky },
  { id: 'vacio', nodes: [] },
]

const chosen = reactive<Record<string, string | undefined>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.chosen])))
const events = ref('')
</script>

<template>
  <Story id="nebulatree" title="NebulaTree">
    <Variant v-for="estado in estados" :id="`nebulatree-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <p class="story-title">Plan de cuentas</p>
        <NebulaTree
          v-model="chosen[estado.id]"
          label="Plan de cuentas"
          :nodes="estado.nodes"
          :expanded="estado.expanded"
          :load-children="estado.load"
          @load-error="events = 'load-error'"
        />
        <output data-testid="events">{{ events }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 32rem);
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
