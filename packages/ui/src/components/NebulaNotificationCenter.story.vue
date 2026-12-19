<script setup lang="ts">
import NebulaButton from './NebulaButton.vue'
import NebulaNotificationCenter from './NebulaNotificationCenter.vue'
import NebulaProvider from './NebulaProvider.vue'
import { markRead, notifications, pushNotification, resetNotifications, type NebulaNotification } from '../stores/notifications'
import { notify } from '../stores/toasts'
import { NEBULA_TONES } from '../utils/tones'

const at = new Date(2026, 11, 13, 9, 30).getTime()
const sample = (count: number, title: string, text: string): NebulaNotification[] =>
  Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    tone: NEBULA_TONES[index % NEBULA_TONES.length],
    title: `${title} ${index + 1}`,
    text,
    createdAt: at - index * 60000,
    read: index % 2 === 1,
  }))

resetNotifications()
pushNotification('success', 'Pedido guardado', 'El folio 1042 quedó registrado.')
pushNotification('warning', 'Saldo bajo', 'Quedan menos de 10 folios.')
pushNotification('info', 'Cierre mensual', 'El periodo se cierra el viernes.')
markRead(notifications[notifications.length - 1].id)

const fail = () => notify('error', 'Fallo')
const estados = [
  { id: 'bandeja', locale: 'es', items: undefined },
  { id: 'vacio', locale: 'es', items: [] },
  { id: 'muchas', locale: 'es', items: sample(120, 'Aviso', 'Detalle del aviso.') },
  { id: 'largo', locale: 'es', items: sample(2, 'Desincronizacionmasivadecomprobantesfiscales', 'referenciaexterna'.repeat(6)) },
  { id: 'ingles', locale: 'en', items: sample(2, 'Notice', 'Detail.') },
] as const
</script>

<template>
  <Story id="nebulanotificationcenter" title="NebulaNotificationCenter">
    <Variant v-for="estado in estados" :id="`nebulanotificationcenter-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="estado.locale" />
        <NebulaNotificationCenter :items="estado.items as NebulaNotification[] | undefined" />
        <NebulaButton v-if="estado.id === 'bandeja'" class="send" size="sm" variant="bordered" @click="fail">Enviar aviso</NebulaButton>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--sp-4);
  width: min(100vw, 32rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
  overflow-wrap: anywhere;
}
</style>
