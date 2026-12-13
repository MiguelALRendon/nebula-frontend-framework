<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaQueryBuilder from './NebulaQueryBuilder.vue'
import type { QueryCondition, QueryField, QueryGroup } from '../utils/queryTree'
import { isGroup } from '../utils/queryTree'

const fields: QueryField[] = [
  {
    key: 'estado',
    label: 'Estado',
    type: 'enum',
    options: [
      { value: 'activo', label: 'Activo' },
      { value: 'cerrado', label: 'Cerrado' },
    ],
  },
  { key: 'monto', label: 'Monto', type: 'number' },
  { key: 'cliente', label: 'Cliente', type: 'text' },
  { key: 'fecha', label: 'Fecha', type: 'date' },
]

const condition = (id: string, field: string, operator: string, value: QueryCondition['value']): QueryCondition => ({ id, field, operator, value })
const group = (id: string, combinator: QueryGroup['combinator'], ...children: QueryGroup['children']): QueryGroup => ({ id, combinator, children })

const flat = () => group('g0', 'and', condition('c1', 'estado', 'eq', 'activo'), condition('c2', 'monto', 'gte', 100))
const nested = () =>
  group(
    'g0',
    'and',
    condition('c1', 'estado', 'eq', 'activo'),
    group('g1', 'or', condition('c2', 'monto', 'gte', 1234.5), group('g2', 'and', condition('c3', 'fecha', 'after', '2026-11-01'))),
  )
const deepest = () => group('g0', 'and', group('g1', 'or', group('g2', 'and', group('g3', 'or', condition('c1', 'cliente', 'contains', 'Norte')))))

const queries = reactive<Record<string, QueryGroup>>({
  vacia: group('g0', 'and'),
  plana: flat(),
  anidada: nested(),
  maxima: deepest(),
  'valor-vacio': group('g0', 'and', condition('c1', 'cliente', 'contains', null)),
  hover: flat(),
  presionado: flat(),
  foco: flat(),
  movil: flat(),
  contenedor: flat(),
})
const events = ref('')

const serialize = (node: QueryGroup | QueryCondition): string =>
  isGroup(node) ? `${node.combinator}(${node.children.map(serialize).join(',')})` : `${node.field} ${node.operator} ${node.value ?? ''}`

function update(id: string, query: QueryGroup) {
  queries[id] = query
  events.value = serialize(query)
}
</script>

<template>
  <Story id="nebulaquerybuilder" title="NebulaQueryBuilder">
    <Variant v-for="(query, id) in queries" :id="`nebulaquerybuilder-${id}`" :key="id" :title="String(id)">
      <div data-testid="story-root" class="story-root" :class="{ narrow: id === 'contenedor' }">
        <p class="story-title">Pedidos</p>
        <NebulaQueryBuilder :model-value="query" :fields="fields" @update:model-value="update(String(id), $event)" />
        <output data-testid="events">{{ events }}</output>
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
.story-root.narrow {
  width: min(100vw, 25rem);
}
output {
  display: block;
  margin-top: var(--sp-3);
  overflow-wrap: anywhere;
  color: var(--text-2);
  font-size: var(--fs-sm);
}
</style>
