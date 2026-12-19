<script setup lang="ts">
import { ref } from 'vue'
import NebulaOrgChart from './NebulaOrgChart.vue'
import NebulaProvider from './NebulaProvider.vue'
import type { OrgNode } from '../utils/orgModel'

const node = (id: string, parentId: string | null, name: string, title?: string, hue?: number): OrgNode => ({ id, parentId, name, title, hue })

const company: OrgNode[] = [
  node('ceo', null, 'Ana Ruiz', 'Dirección general', 158),
  node('cto', 'ceo', 'Beto Soto', 'Tecnología', 214),
  node('cfo', 'ceo', 'Carla Paz', 'Finanzas', 36),
  node('coo', 'ceo', 'Dario Luna', 'Operaciones', 6),
  node('dev', 'cto', 'Elena Vega', 'Desarrollo', 214),
  node('ops', 'cto', 'Fabio Mora', 'Infraestructura', 214),
  node('qa', 'dev', 'Gema Rey', 'Calidad', 214),
  node('con', 'cfo', 'Hugo Bravo', 'Contabilidad', 36),
]
const english: OrgNode[] = company.map((item, index) => ({
  ...item,
  title: ['General management', 'Technology', 'Finance', 'Operations', 'Engineering', 'Infrastructure', 'Quality', 'Accounting'][index],
}))
const forest: OrgNode[] = [
  node('a', null, 'Ines Cano', 'Ventas'),
  node('a1', 'a', 'Jorge Diaz', 'Cuentas'),
  node('b', null, 'Karla Neri', 'Soporte'),
  node('b1', 'b', 'Luis Ochoa', 'Nivel 1'),
  node('b2', 'b', 'Maria Pina', 'Nivel 2'),
  node('huerfano', 'no-existe', 'Nora Sol', 'Sin jefe'),
]
const hostile: OrgNode[] = [
  node('r', null, 'Persona con un nombre larguísimo ' + 'y'.repeat(120), 'Cargo ' + 'w'.repeat(120)),
  node('x', 'r', '<img src=x onerror=alert(1)>', '<b>cargo</b>'),
  node('c1', 'c2', 'Ciclo uno'),
  node('c2', 'c1', 'Ciclo dos'),
  { id: '', parentId: null, name: 'sin id' },
]
const many: OrgNode[] = Array.from({ length: 300 }, (_, index) =>
  node(`n${index}`, index === 0 ? null : `n${Math.floor((index - 1) / 4)}`, `Persona ${index + 1}`, 'Equipo'),
)

const cases = [
  { id: 'vacio', nodes: [] as OrgNode[] },
  { id: 'tres-niveles', nodes: company },
  { id: 'colapsado', nodes: company, expanded: ['ceo'] },
  { id: 'varias-raices', nodes: forest },
  { id: 'ingles', nodes: english, locale: 'en' },
  { id: 'extremo', nodes: hostile },
  { id: 'muchas', nodes: many },
] as const

const open = ref<Record<string, string[] | undefined>>(Object.fromEntries(cases.map((item) => [item.id, 'expanded' in item ? [...item.expanded] : undefined])))
const log = ref('')
</script>

<template>
  <Story id="nebulaorgchart" title="NebulaOrgChart">
    <Variant v-for="item in cases" :id="`nebulaorgchart-${item.id}`" :key="item.id" :title="item.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="'locale' in item ? item.locale : 'es'" />
        <NebulaOrgChart v-model:expanded="open[item.id]" :nodes="item.nodes as OrgNode[]" @node-select="log = $event" />
        <output class="log" data-testid="log">{{ log }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 56rem);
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
