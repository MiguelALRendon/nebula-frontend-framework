<script setup lang="ts">
import { ref } from 'vue'
import { NebulaAvatar, NebulaCard } from '@miguelalrendon/ui'
import { NebulaOrgChart, type OrgNode } from '@miguelalrendon/ui/org-chart'
import { NebulaRichTextEditor } from '@miguelalrendon/ui/rich-text-editor'
import { NebulaFlowEditor, type FlowModel } from '@miguelalrendon/ui/flow-editor'
import { NebulaResourceScheduler, type SchedulerEvent, type SchedulerResource, type SchedulerView } from '@miguelalrendon/ui/resource-scheduler'
import { NebulaGanttChart, type GanttDependencyChange, type GanttTask, type GanttTaskChange, type GanttViewMode } from '@miguelalrendon/ui/gantt-chart'

const tasks = ref<GanttTask[]>([
  { id: 'analisis', name: 'Análisis de requisitos', start: '2026-11-16', end: '2026-11-20', progress: 100 },
  { id: 'diseno', name: 'Diseño de la solución', start: '2026-11-23', end: '2026-12-02', progress: 70, dependencies: ['analisis'] },
  { id: 'datos', name: 'Migración de datos', start: '2026-11-23', end: '2026-11-27', progress: 40, dependencies: ['analisis'] },
  { id: 'build', name: 'Construcción', start: '2026-12-03', end: '2026-12-18', progress: 20, dependencies: ['diseno', 'datos'] },
  { id: 'pruebas', name: 'Pruebas de aceptación', start: '2026-12-21', end: '2026-12-29', dependencies: ['build'] },
  { id: 'salida', name: 'Salida a producción', start: '2026-12-30', end: '2026-12-30', dependencies: ['pruebas'] },
])
const view = ref<GanttViewMode>('week')
const lastChange = ref('Sin cambios')

const resources: SchedulerResource[] = [
  { id: 'aurora', name: 'Sala Aurora' },
  { id: 'bruma', name: 'Sala Bruma' },
  { id: 'lab', name: 'Laboratorio' },
]
const events: SchedulerEvent[] = [
  { id: 'e1', resourceId: 'aurora', start: '2026-11-23T09:00', end: '2026-11-23T10:30', title: 'Planeación del trimestre' },
  { id: 'e2', resourceId: 'aurora', start: '2026-11-23T10:00', end: '2026-11-23T11:00', title: 'Revisión de diseño' },
  { id: 'e3', resourceId: 'bruma', start: '2026-11-24T13:00', end: '2026-11-24T14:30', title: 'Entrevista de candidatos' },
  { id: 'e4', resourceId: 'lab', start: '2026-11-25T08:00', end: '2026-11-25T12:00', title: 'Pruebas de carga' },
  { id: 'e5', resourceId: 'aurora', start: '2026-11-26T16:00', end: '2026-11-27T09:00', title: 'Mantenimiento nocturno' },
]
const agendaView = ref<SchedulerView>('week')
const agendaDate = ref('2026-11-23')
const picked = ref('Sin selección')

const people: OrgNode[] = [
  { id: 'dir', parentId: null, name: 'Ana Ruiz', title: 'Dirección general', hue: 158 },
  { id: 'tec', parentId: 'dir', name: 'Beto Soto', title: 'Tecnología', hue: 214 },
  { id: 'fin', parentId: 'dir', name: 'Carla Paz', title: 'Finanzas', hue: 36 },
  { id: 'ope', parentId: 'dir', name: 'Darío Luna', title: 'Operaciones', hue: 6 },
  { id: 'des', parentId: 'tec', name: 'Elena Vega', title: 'Desarrollo', hue: 214 },
  { id: 'inf', parentId: 'tec', name: 'Fabio Mora', title: 'Infraestructura', hue: 214 },
  { id: 'con', parentId: 'fin', name: 'Gema Rey', title: 'Contabilidad', hue: 36 },
]
const photos: Record<string, string> = {
  dir: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="16" r="8"/><path d="M4 40a16 16 0 0 1 32 0z"/></svg>')}`,
}
const selected = ref('Sin selección')

const note = ref(
  '<h2>Acta de la reunión</h2><p>Se acordó <strong>priorizar</strong> la migración de datos.</p><ul><li>Revisar el calendario</li><li>Confirmar responsables</li></ul>',
)
const flow = ref<FlowModel>({
  nodes: [
    { id: 'solicitud', label: 'Solicitud', position: { x: 40, y: 40 } },
    { id: 'revision', label: 'Revisión', position: { x: 40, y: 180 } },
    { id: 'aprobada', label: 'Aprobada', position: { x: 40, y: 320 } },
  ],
  edges: [
    { id: 'e1', source: 'solicitud', target: 'revision' },
    { id: 'e2', source: 'revision', target: 'aprobada' },
  ],
})

function move(change: GanttTaskChange): void {
  tasks.value = tasks.value.map((task) => (task.id === change.id ? { ...task, start: change.start, end: change.end } : task))
  lastChange.value = `${change.id}: ${change.start} a ${change.end}`
}
function link(change: GanttDependencyChange): void {
  tasks.value = tasks.value.map((task) => (task.id === change.id ? { ...task, dependencies: [...(task.dependencies ?? []), change.dependsOn] } : task))
  lastChange.value = `${change.id} depende de ${change.dependsOn}`
}
function unlink(change: GanttDependencyChange): void {
  tasks.value = tasks.value.map((task) =>
    task.id === change.id ? { ...task, dependencies: (task.dependencies ?? []).filter((id) => id !== change.dependsOn) } : task,
  )
  lastChange.value = `${change.id} ya no depende de ${change.dependsOn}`
}
</script>

<template>
  <div class="kit-family">
    <NebulaCard title="Diagrama de Gantt">
      <div class="span-all">
        <NebulaGanttChart
          v-model:view-mode="view"
          :tasks="tasks"
          label="Plan de implantación"
          @task-change="move"
          @dependency-add="link"
          @dependency-remove="unlink"
        />
        <p class="note">{{ lastChange }}</p>
      </div>
    </NebulaCard>
    <NebulaCard title="Agenda de recursos">
      <div class="span-all">
        <NebulaResourceScheduler
          v-model:view="agendaView"
          v-model:date="agendaDate"
          :resources="resources"
          :events="events"
          label="Salas de la semana"
          @event-select="picked = $event"
        />
        <p class="note">Evento elegido: {{ picked }}</p>
      </div>
    </NebulaCard>
    <NebulaCard title="Organigrama">
      <div class="span-all">
        <NebulaOrgChart :nodes="people" label="Equipo directivo" @node-select="selected = $event">
          <template #node="{ node }">
            <img v-if="photos[node.id]" class="photo" :src="photos[node.id]" alt="" />
            <NebulaAvatar v-else :name="node.name" :hue="node.hue" />
            <span class="who">
              <strong>{{ node.name }}</strong>
              <span>{{ node.title }}</span>
            </span>
          </template>
        </NebulaOrgChart>
        <p class="note">Nodo elegido: {{ selected }}</p>
      </div>
    </NebulaCard>
    <NebulaCard title="Editor de texto enriquecido">
      <div class="span-all">
        <NebulaRichTextEditor v-model="note" label="Acta de la reunión" placeholder="Escribe el acta" />
        <p class="note">HTML guardado: {{ note.length }} caracteres</p>
      </div>
    </NebulaCard>
    <NebulaCard title="Editor de flujos">
      <div class="span-all">
        <NebulaFlowEditor v-model="flow" label="Flujo de aprobación" />
        <p class="note">{{ flow.nodes.length }} nodos y {{ flow.edges.length }} conexiones</p>
      </div>
    </NebulaCard>
  </div>
</template>

<style scoped src="./kit.css"></style>

<style scoped>
.note {
  margin: var(--sp-3) 0 0;
  color: var(--text-2);
  font-size: var(--fs-sm);
}
.photo {
  width: var(--avatar-size);
  height: var(--avatar-size);
  border-radius: 50%;
  object-fit: cover;
}
.who {
  display: flex;
  flex-direction: column;
  min-width: 0;
  color: var(--text);
  font-size: var(--fs-xs);
  overflow-wrap: anywhere;
}
</style>
