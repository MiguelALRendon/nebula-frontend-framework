<script setup lang="ts">
import { ref } from 'vue'
import NebulaGanttChart from './NebulaGanttChart.vue'
import NebulaProvider from './NebulaProvider.vue'
import { ganttLoader } from '../utils/lazy/gantt'
import type { GanttDependencyChange, GanttTask, GanttTaskChange, GanttViewMode } from '../utils/ganttTypes'

const STALLED = 'nebulaganttchart-cargando'
const FAILING = 'nebulaganttchart-error'
const load = ganttLoader.load
ganttLoader.load = () => {
  const variant = new URLSearchParams(window.location.search).get('variantId')
  if (variant === STALLED) return new Promise(() => undefined)
  if (variant === FAILING) return Promise.reject(new Error('sin red'))
  return load()
}

const plan: GanttTask[] = [
  { id: 'analisis', name: 'Análisis', start: '2026-12-01', end: '2026-12-04', progress: 100 },
  { id: 'diseno', name: 'Diseño', start: '2026-12-05', end: '2026-12-10', progress: 60, dependencies: ['analisis'] },
  { id: 'datos', name: 'Modelo de datos', start: '2026-12-05', end: '2026-12-08', progress: 40, dependencies: ['analisis'] },
  { id: 'build', name: 'Construcción', start: '2026-12-11', end: '2026-12-22', progress: 15, dependencies: ['diseno', 'datos'] },
  { id: 'pruebas', name: 'Pruebas', start: '2026-12-23', end: '2026-12-29', dependencies: ['build'] },
  { id: 'lanzamiento', name: 'Lanzamiento', start: '2026-12-30', end: '2026-12-30', dependencies: ['pruebas'] },
]
const english = plan.map((task, index) => ({ ...task, name: ['Analysis', 'Design', 'Data model', 'Build', 'Testing', 'Launch'][index] }))
const hostile: GanttTask[] = [
  { id: 'a', name: '<img src=x onerror=alert(1)>', start: '2026-12-01', end: '2026-12-03', dependencies: ['b', 'nada'] },
  { id: 'b', name: 'x'.repeat(300), start: '2026-12-02', end: '2026-12-06', dependencies: ['a'] },
  { id: 'c', name: 'Fecha inválida', start: '2026-02-31', end: '2026-12-06' },
  { id: 'd', name: 'Fin antes del inicio', start: '2026-12-09', end: '2026-12-08' },
  { id: 'e', name: 'Un día', start: '2026-12-10', end: '2026-12-10', progress: 140 },
]
const many: GanttTask[] = Array.from({ length: 300 }, (_, index) => ({
  id: `t${index}`,
  name: `Tarea ${index + 1}`,
  start: `2026-12-${String(1 + (index % 25)).padStart(2, '0')}`,
  end: `2026-12-${String(3 + (index % 25)).padStart(2, '0')}`,
  progress: index % 100,
  dependencies: index > 0 && index % 3 === 0 ? [`t${index - 1}`] : [],
}))

const casos = [
  { id: 'cargando', tasks: plan },
  { id: 'vacio', tasks: [] as GanttTask[] },
  { id: 'con-datos', tasks: plan },
  { id: 'dia', tasks: plan, view: 'day' as GanttViewMode },
  { id: 'mes', tasks: plan, view: 'month' as GanttViewMode },
  { id: 'solo-lectura', tasks: plan, readonly: true },
  { id: 'error', tasks: plan },
  { id: 'ingles', tasks: english, locale: 'en', region: 'us' },
  { id: 'extremo', tasks: hostile },
  { id: 'muchas', tasks: many },
] as const

const data = ref<Record<string, GanttTask[]>>(Object.fromEntries(casos.map((caso) => [caso.id, structuredClone(caso.tasks as GanttTask[])])))
const views = ref<Record<string, GanttViewMode>>(Object.fromEntries(casos.map((caso) => [caso.id, ('view' in caso ? caso.view : 'week') as GanttViewMode])))
const log = ref('')

function change(id: string, update: GanttTaskChange): void {
  data.value[id] = data.value[id].map((task) => (task.id === update.id ? { ...task, start: update.start, end: update.end } : task))
  log.value = `${update.id} ${update.start} ${update.end}`
}
function add(id: string, update: GanttDependencyChange): void {
  data.value[id] = data.value[id].map((task) => (task.id === update.id ? { ...task, dependencies: [...(task.dependencies ?? []), update.dependsOn] } : task))
}
function remove(id: string, update: GanttDependencyChange): void {
  data.value[id] = data.value[id].map((task) =>
    task.id === update.id ? { ...task, dependencies: (task.dependencies ?? []).filter((dependency) => dependency !== update.dependsOn) } : task,
  )
}
</script>

<template>
  <Story id="nebulaganttchart" title="NebulaGanttChart">
    <Variant v-for="caso in casos" :id="`nebulaganttchart-${caso.id}`" :key="caso.id" :title="caso.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="'locale' in caso ? caso.locale : 'es'" />
        <NebulaGanttChart
          v-model:view-mode="views[caso.id]"
          :tasks="data[caso.id]"
          :readonly="'readonly' in caso"
          :region="'region' in caso ? caso.region : undefined"
          @task-change="change(caso.id, $event)"
          @dependency-add="add(caso.id, $event)"
          @dependency-remove="remove(caso.id, $event)"
        />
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
.story-root :deep(.current-highlight),
.story-root :deep(.current-ball-highlight) {
  display: none;
}
.story-root :deep(.current-date-highlight) {
  background: none;
  color: var(--text-2);
}
.log {
  display: block;
  min-height: var(--sp-5);
  color: var(--text-2);
  font-size: var(--fs-xs);
}
</style>
