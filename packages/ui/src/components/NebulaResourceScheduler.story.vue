<script setup lang="ts">
import { ref } from 'vue'
import NebulaResourceScheduler from './NebulaResourceScheduler.vue'
import NebulaProvider from './NebulaProvider.vue'
import type { SchedulerEvent, SchedulerResource, SchedulerView } from '../utils/schedulerTypes'

const resources: SchedulerResource[] = [
  { id: 'a', name: 'Sala Aurora' },
  { id: 'b', name: 'Sala Bruma' },
  { id: 'c', name: 'Laboratorio' },
]
const events: SchedulerEvent[] = [
  { id: 'e1', resourceId: 'a', start: '2026-12-14T09:00', end: '2026-12-14T10:30', title: 'Planeación' },
  { id: 'e2', resourceId: 'a', start: '2026-12-14T10:00', end: '2026-12-14T11:00', title: 'Revisión de diseño' },
  { id: 'e3', resourceId: 'b', start: '2026-12-14T13:00', end: '2026-12-14T14:00', title: 'Entrevista' },
  { id: 'e4', resourceId: 'c', start: '2026-12-15T08:00', end: '2026-12-15T12:00', title: 'Pruebas de carga' },
  { id: 'e5', resourceId: 'a', start: '2026-12-16T16:00', end: '2026-12-17T09:00', title: 'Mantenimiento nocturno' },
  { id: 'e6', resourceId: 'b', start: '2026-12-17T07:00', end: '2026-12-17T08:30', title: 'Antes del horario' },
]
const english: SchedulerEvent[] = events.map((event, index) => ({
  ...event,
  title: ['Planning', 'Design review', 'Interview', 'Load testing', 'Overnight maintenance', 'Before hours'][index],
}))
const overlapping: SchedulerEvent[] = [
  { id: 'o1', resourceId: 'a', start: '2026-12-14T09:00', end: '2026-12-14T12:00', title: 'Uno' },
  { id: 'o2', resourceId: 'a', start: '2026-12-14T09:30', end: '2026-12-14T11:00', title: 'Dos' },
  { id: 'o3', resourceId: 'a', start: '2026-12-14T10:00', end: '2026-12-14T10:30', title: 'Tres' },
  { id: 'o4', resourceId: 'b', start: '2026-12-14T08:00', end: '2026-12-14T08:05', title: 'Cinco minutos' },
]
const hostile: SchedulerEvent[] = [
  { id: 'x1', resourceId: 'a', start: '2026-12-14T09:00', end: '2026-12-14T10:00', title: '<img src=x onerror=alert(1)> ' + 'x'.repeat(200) },
  { id: 'x2', resourceId: 'a', start: '2026-12-14T11:00', end: '2026-12-14T10:00', title: 'Fin antes del inicio' },
  { id: 'x3', resourceId: 'zz', start: '2026-12-14T09:00', end: '2026-12-14T10:00', title: 'Recurso desconocido' },
  { id: 'x4', resourceId: 'a', start: '2026-02-31T09:00', end: '2026-12-14T10:00', title: 'Fecha inválida' },
  { id: 'x5', resourceId: 'b', start: '2026-12-14T06:00', end: '2026-12-14T21:00', title: 'Todo el día' },
]
const hostileResources: SchedulerResource[] = [
  { id: 'a', name: 'Recurso con un nombre larguísimo ' + 'z'.repeat(80) },
  { id: 'b', name: 'B' },
]
const many: SchedulerEvent[] = Array.from({ length: 400 }, (_, index) => ({
  id: `m${index}`,
  resourceId: ['a', 'b', 'c'][index % 3],
  start: `2026-12-${String(14 + (index % 7)).padStart(2, '0')}T${String(8 + (index % 9)).padStart(2, '0')}:00`,
  end: `2026-12-${String(14 + (index % 7)).padStart(2, '0')}T${String(9 + (index % 9)).padStart(2, '0')}:00`,
  title: `Evento ${index + 1}`,
}))

const cases = [
  { id: 'vacio', resources: [] as SchedulerResource[], events: [] as SchedulerEvent[] },
  { id: 'semana', resources, events },
  { id: 'dia', resources, events, view: 'day' as SchedulerView },
  { id: 'solapados', resources, events: overlapping, view: 'day' as SchedulerView },
  { id: 'ingles', resources, events: english, locale: 'en', region: 'us' },
  { id: 'extremo', resources: hostileResources, events: hostile },
  { id: 'muchas', resources, events: many },
] as const

const views = ref<Record<string, SchedulerView>>(Object.fromEntries(cases.map((item) => [item.id, ('view' in item ? item.view : 'week') as SchedulerView])))
const dates = ref<Record<string, string>>(Object.fromEntries(cases.map((item) => [item.id, '2026-12-14'])))
const log = ref('')
</script>

<template>
  <Story id="nebularesourcescheduler" title="NebulaResourceScheduler">
    <Variant v-for="item in cases" :id="`nebularesourcescheduler-${item.id}`" :key="item.id" :title="item.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="'locale' in item ? item.locale : 'es'" />
        <NebulaResourceScheduler
          v-model:view="views[item.id]"
          v-model:date="dates[item.id]"
          :resources="item.resources as SchedulerResource[]"
          :events="item.events as SchedulerEvent[]"
          :region="'region' in item ? item.region : undefined"
          @event-select="log = $event"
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
.log {
  display: block;
  min-height: var(--sp-5);
  color: var(--text-2);
  font-size: var(--fs-xs);
}
</style>
