<script setup lang="ts">
import NebulaDiffViewer, { type DiffField } from './NebulaDiffViewer.vue'
import NebulaProvider from './NebulaProvider.vue'

const todoCambia: DiffField[] = [
  { key: 'name', label: 'Nombre', before: 'Proyecto Alfa', after: 'Proyecto Beta' },
  { key: 'owner', label: 'Responsable', after: 'Ana Pérez' },
  { key: 'notes', label: 'Notas', before: 'Pendiente de revisión' },
  { key: 'budget', label: 'Presupuesto', kind: 'number', before: 12500.5, after: 18200 },
  { key: 'due', label: 'Vencimiento', kind: 'date', before: '2026-11-20', after: '2026-12-15' },
  { key: 'tags', label: 'Etiquetas', before: ['a', 'b'], after: ['a', 'c'] },
]
const sinCambios: DiffField[] = [
  { key: 'name', label: 'Nombre', before: 'Proyecto Alfa', after: 'Proyecto Alfa' },
  { key: 'budget', label: 'Presupuesto', kind: 'number', before: 12500, after: 12500 },
  { key: 'due', label: 'Vencimiento', kind: 'date', before: '2026-11-20', after: '2026-11-20' },
]
const vacios: DiffField[] = [
  { key: 'a', label: 'Ambos vacíos', before: null, after: '' },
  { key: 'b', label: 'Solo antes', before: 'Valor previo', after: undefined },
  { key: 'c', label: 'Solo después', before: '', after: 'Valor nuevo' },
]
const numeros: DiffField[] = [
  { key: 'a', label: 'Cantidad', kind: 'number', before: 5, after: 1250 },
  { key: 'b', label: 'Importe', kind: 'number', before: 1234.56, after: 99999.9 },
  { key: 'c', label: 'Negativo', kind: 'number', before: -40, after: -4000.25 },
]
const largo: DiffField[] = [
  {
    key: 'a',
    label: 'Etiquetamuylargasinespacios'.repeat(3),
    before: 'Valorpreviomuylargosinespacios'.repeat(4),
    after: 'Valornuevomuylargosinespacios'.repeat(4),
  },
]
const casos = [
  { id: 'sin-cambios', locale: 'es', fields: sinCambios, onlyChanges: false },
  { id: 'todo-cambia', locale: 'es', fields: todoCambia, onlyChanges: false },
  { id: 'vacios', locale: 'es', fields: vacios, onlyChanges: false },
  { id: 'numeros', locale: 'es', fields: numeros, onlyChanges: false },
  { id: 'solo-cambios', locale: 'es', fields: [...sinCambios, ...todoCambia.slice(0, 2)], onlyChanges: true },
  { id: 'largo', locale: 'es', fields: largo, onlyChanges: false },
  {
    id: 'extremo',
    locale: 'es',
    fields: [{ key: 'a', label: 'Palabra'.repeat(43), before: 'Palabra'.repeat(43), after: 'Palabra'.repeat(43) }],
    onlyChanges: false,
  },
  { id: 'ingles', locale: 'en', fields: todoCambia.slice(0, 5), onlyChanges: false },
] as const
</script>

<template>
  <Story id="nebuladiffviewer" title="NebulaDiffViewer">
    <Variant v-for="caso in casos" :id="`nebuladiffviewer-${caso.id}`" :key="caso.id" :title="caso.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="caso.locale" />
        <NebulaDiffViewer :fields="[...caso.fields]" :only-changes="caso.onlyChanges" region="mx" />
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
</style>
