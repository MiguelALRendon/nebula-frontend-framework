<script setup lang="ts">
import NebulaTimeline, { type TimelineItem } from './NebulaTimeline.vue'
import NebulaProvider from './NebulaProvider.vue'

const AT = '2026-12-04T15:30:00'
const nodos: TimelineItem[] = [
  { id: 1, type: 'create', title: 'Pedido creado', at: AT, icon: 'plus' },
  { id: 2, type: 'comment', title: 'Comentario de Ana', description: 'Falta confirmar la dirección de entrega.', at: '2026-12-04T16:10:00', icon: 'comment' },
  { id: 3, type: 'edit', title: 'Importe actualizado', at: '2026-12-05T09:00:00', icon: 'edit', tone: 'warning' },
  { id: 4, type: 'close', title: 'Pedido entregado', at: '2026-12-06T12:45:00', icon: 'check', tone: 'success' },
]
const estados: TimelineItem[] = [
  { id: 1, type: 'a', title: 'Éxito', at: AT, tone: 'success', icon: 'check' },
  { id: 2, type: 'b', title: 'Información', at: AT, tone: 'info', icon: 'info' },
  { id: 3, type: 'c', title: 'Advertencia', at: AT, tone: 'warning', icon: 'flag' },
  { id: 4, type: 'd', title: 'Rechazo', at: AT, substate: 'rechazado', icon: 'close' },
]
const largo: TimelineItem[] = [
  {
    id: 1,
    type: 'x',
    title: 'Desincronizacionmasivadecomprobantesfiscales'.repeat(2),
    description: 'Detalle'.repeat(20),
    at: AT,
    tone: 'error',
    stateLabel: 'Estadomuylargoparaprobarelajuste'.repeat(2),
    icon: 'info',
  },
  { id: 2, type: 'y', title: 'Sin icono ni hora válida', at: 'ayer' },
]
const casos = [
  { id: 'vacio', locale: 'es', items: [] as TimelineItem[] },
  { id: 'un-nodo', locale: 'es', items: nodos.slice(0, 1) },
  { id: 'muchos', locale: 'es', items: nodos },
  { id: 'estados', locale: 'es', items: estados },
  { id: 'largo', locale: 'es', items: largo },
  {
    id: 'extremo',
    locale: 'es',
    items: [
      {
        id: 1,
        type: 'Palabra'.repeat(43),
        title: 'Palabra'.repeat(43),
        description: 'Palabra'.repeat(43),
        at: AT,
        tone: 'error',
        stateLabel: 'Palabra'.repeat(43),
        icon: 'info',
      },
    ],
  },
  { id: 'ingles', locale: 'en', items: nodos.slice(0, 2) },
] as const
</script>

<template>
  <Story id="nebulatimeline" title="NebulaTimeline">
    <Variant v-for="caso in casos" :id="`nebulatimeline-${caso.id}`" :key="caso.id" :title="caso.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="caso.locale" />
        <NebulaTimeline :items="[...caso.items]" />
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
</style>
