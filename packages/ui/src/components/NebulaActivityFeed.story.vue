<script setup lang="ts">
import NebulaActivityFeed, { type FeedEvent } from './NebulaActivityFeed.vue'
import NebulaProvider from './NebulaProvider.vue'

const unDia: FeedEvent[] = [
  { id: 1, at: '2026-11-18T09:15:00', actor: 'Ana Pérez', text: 'creó el pedido', icon: 'plus' },
  { id: 2, at: '2026-11-18T11:40:00', actor: 'Luis Gómez', text: 'agregó un comentario', icon: 'comment' },
  { id: 3, at: '2026-11-18T16:05:00', text: 'El sistema envió el recordatorio' },
]
const variosDias: FeedEvent[] = [
  ...unDia,
  { id: 4, at: '2026-11-19T10:30:00', actor: 'Marta Ríos', text: 'actualizó el importe', icon: 'edit' },
  { id: 5, at: '2026-11-17T08:00:00', actor: 'Paulo Díaz', text: 'importó los datos', icon: 'upload' },
  { id: 6, at: '2026-11-19T23:59:00', actor: 'Ana Pérez', text: 'cerró el pedido', icon: 'check' },
]
const largo: FeedEvent[] = [
  { id: 1, at: '2026-11-18T09:15:00', actor: 'Nombremuylargosinespacios'.repeat(3), text: 'Textomuylargosinespacios'.repeat(8), icon: 'comment' },
]
const casos = [
  { id: 'un-dia', locale: 'es', events: unDia },
  { id: 'varios-dias', locale: 'es', events: variosDias },
  { id: 'vacio', locale: 'es', events: [] as FeedEvent[] },
  { id: 'largo', locale: 'es', events: largo },
  { id: 'extremo', locale: 'es', events: [{ id: 1, at: '2026-11-18T09:15:00', actor: 'Palabra'.repeat(43), text: 'Palabra'.repeat(43), icon: 'comment' }] },
  { id: 'ingles', locale: 'en', events: variosDias.slice(0, 4) },
] as const
</script>

<template>
  <Story id="nebulaactivityfeed" title="NebulaActivityFeed">
    <Variant v-for="caso in casos" :id="`nebulaactivityfeed-${caso.id}`" :key="caso.id" :title="caso.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="caso.locale" />
        <NebulaActivityFeed :events="[...caso.events]" region="mx" />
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
