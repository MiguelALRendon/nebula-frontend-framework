<script setup lang="ts">
import NebulaStatusPipeline, { type PipelineStage } from './NebulaStatusPipeline.vue'
import NebulaProvider from './NebulaProvider.vue'

const cuatro: PipelineStage[] = [
  { id: 'a', label: 'Captura', state: 'completado' },
  { id: 'b', label: 'Revisión', state: 'en-revision' },
  { id: 'c', label: 'Autorización', state: 'pendiente' },
  { id: 'd', label: 'Cierre' },
]
const tonos: PipelineStage[] = [
  { id: 'a', label: 'Etapa uno', tone: 'success' },
  { id: 'b', label: 'Etapa dos', tone: 'info' },
  { id: 'c', label: 'Etapa tres', tone: 'warning', stateLabel: 'Con retraso' },
  { id: 'd', label: 'Etapa cuatro', tone: 'error', icon: 'flag' },
]
const largo: PipelineStage[] = [
  { id: 'a', label: 'Desincronizacionmasivadecomprobantesfiscales'.repeat(2), state: 'estadodeotrodominio' },
  { id: 'b', label: 'Etapa breve' },
]
const casos = [
  { id: 'una', width: 'ancho', current: 'a', stages: cuatro.slice(0, 1) },
  { id: 'cuatro', width: 'ancho', current: 'b', stages: cuatro },
  { id: 'inicio', width: 'ancho', current: 'a', stages: cuatro },
  { id: 'final', width: 'ancho', current: 'd', stages: cuatro },
  { id: 'tonos', width: 'ancho', current: 'c', stages: tonos },
  { id: 'vacio', width: 'ancho', current: 'a', stages: [] as PipelineStage[] },
  { id: 'estrecho', width: 'estrecho', current: 'b', stages: cuatro },
  { id: 'largo', width: 'estrecho', current: 'a', stages: largo },
  {
    id: 'extremo',
    width: 'estrecho',
    current: 'a',
    stages: [{ id: 'a', label: 'Palabra'.repeat(43), state: 'Palabra'.repeat(43), stateLabel: 'Palabra'.repeat(43) }],
  },
] as const
</script>

<template>
  <Story id="nebulastatuspipeline" title="NebulaStatusPipeline">
    <Variant v-for="caso in casos" :id="`nebulastatuspipeline-${caso.id}`" :key="caso.id" :title="caso.id">
      <div data-testid="story-root" class="story-root" :class="caso.width">
        <NebulaProvider :ambient="false" locale="es" />
        <NebulaStatusPipeline :stages="[...caso.stages]" :current="caso.current" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.ancho {
  width: min(100vw, 56rem);
}
.estrecho {
  width: min(100vw, 22rem);
}
</style>
