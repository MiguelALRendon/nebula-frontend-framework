<script setup lang="ts">
import { nextTick, ref, useTemplateRef } from 'vue'
import {
  NButton,
  NCard,
  NebulaAlert,
  NebulaBanner,
  NebulaChip,
  NebulaCounterBadge,
  NebulaNotificationCenter,
  NebulaProgressRing,
  NebulaResult,
  NebulaSkeletonGroup,
  NebulaStatusDot,
  NebulaTag,
  confirm,
  notify,
  prompt,
  type NebulaTone,
  type ResultVariant,
} from '@nebula/ui'

const alerts: { tone: NebulaTone; title: string; text: string }[] = [
  { tone: 'success', title: 'Pedido guardado', text: 'El folio 1042 quedó registrado.' },
  { tone: 'info', title: 'Cierre mensual', text: 'El periodo se cierra el viernes.' },
  { tone: 'warning', title: 'Saldo bajo', text: 'Quedan menos de 10 folios.' },
  { tone: 'error', title: 'No se guardó', text: 'Revisa los campos marcados.' },
]
const results: ResultVariant[] = ['success', '403', '404', '500', 'offline']
const result = ref<ResultVariant>('success')
const banner = ref(true)

async function remove() {
  const accepted = await confirm({ title: '¿Borrar el borrador?', message: 'Esta acción no se puede deshacer.', tone: 'error' })
  if (accepted) notify('success', 'Borrador eliminado')
}
async function rename() {
  const name = await prompt({
    title: 'Renombrar vista',
    label: 'Nombre de la vista',
    defaultValue: 'Pendientes',
    validate: (value) => (value.trim() ? null : 'Escribe un nombre.'),
  })
  if (name !== null) notify('success', 'Vista renombrada', name)
}
const presence = ['en-linea', 'ocupado', 'desconectado']
const substates = ['aprobado', 'por-vencer', 'cancelado', 'borrador']
const skeletons = ['list', 'card', 'table', 'form'] as const
const cities = ref(['Monterrey', 'Guadalajara', 'Mérida'])
const chosen = ref<string[]>(['Monterrey'])
const pending = ref(98)
const progress = ref(50)

const choose = (city: string) => (chosen.value = chosen.value.includes(city) ? chosen.value.filter((item) => item !== city) : [...chosen.value, city])
const chips = useTemplateRef<HTMLElement>('chips')

async function discard(city: string): Promise<void> {
  const index = cities.value.indexOf(city)
  cities.value = cities.value.filter((item) => item !== city)
  await nextTick()
  const targets = chips.value!.querySelectorAll<HTMLElement>('.chip-main, .refill')
  targets[Math.min(index, targets.length - 1)].focus()
}
const refill = () => (cities.value = ['Monterrey', 'Guadalajara', 'Mérida'])
const addPending = () => (pending.value += 1)
const advance = () => (progress.value = progress.value >= 100 ? 0 : progress.value + 25)
const send = () => notify('warning', 'Saldo bajo', 'Quedan menos de 10 folios.')
const restore = () => (banner.value = true)
const acknowledge = () => notify('info', 'Aviso atendido')
</script>

<template>
  <div class="kit-family">
    <NCard title="Banner">
      <div class="span-all stack">
        <NebulaBanner v-model="banner" tone="warning">
          Tu certificado vence en 5 días.
          <template #action><NButton size="sm" variant="bordered" @click="acknowledge">Renovar</NButton></template>
        </NebulaBanner>
        <NButton v-if="!banner" class="restore" size="sm" variant="bordered" @click="restore">Mostrar el banner otra vez</NButton>
      </div>
    </NCard>
    <NCard title="Alertas">
      <div class="span-all stack">
        <NebulaAlert v-for="alert in alerts" :key="alert.tone" :tone="alert.tone" :title="alert.title">
          {{ alert.text }}
          <template #action><NButton size="sm" variant="bordered" @click="acknowledge">Entendido</NButton></template>
        </NebulaAlert>
      </div>
    </NCard>
    <NCard title="Pantallas de resultado">
      <div class="span-all stack">
        <div class="inline" role="group" aria-label="Variante de resultado">
          <NButton
            v-for="item in results"
            :key="item"
            size="sm"
            :variant="item === result ? 'filled' : 'bordered'"
            :aria-pressed="item === result"
            @click="result = item"
          >
            {{ item }}
          </NButton>
        </div>
        <NebulaResult :variant="result">
          <template #actions><NButton size="sm" @click="acknowledge">Continuar</NButton></template>
        </NebulaResult>
      </div>
    </NCard>
    <NCard title="Confirmación y petición de dato">
      <div class="span-all inline">
        <NButton variant="bordered" danger @click="remove">Borrar borrador</NButton>
        <NButton variant="bordered" @click="rename">Renombrar vista</NButton>
      </div>
    </NCard>
    <NCard title="Estados, contador, etiquetas y chips">
      <div class="span-all stack">
        <div class="inline">
          <NebulaStatusDot v-for="item in presence" :key="item" :substate="item" />
        </div>
        <div class="inline">
          <NebulaTag v-for="item in substates" :key="item" :substate="item" />
          <NebulaTag tone="info">Proveedor</NebulaTag>
        </div>
        <div ref="chips" class="inline">
          <NebulaChip
            v-for="city in cities"
            :key="city"
            selectable
            removable
            :selected="chosen.includes(city)"
            @update:selected="choose(city)"
            @remove="discard(city)"
          >
            {{ city }}
          </NebulaChip>
          <NButton v-if="!cities.length" class="refill" size="sm" variant="bordered" @click="refill">Restaurar ciudades</NButton>
        </div>
        <div class="inline">
          <NebulaCounterBadge :value="pending">
            <NButton icon="inbox" variant="bordered" label="Sumar un pendiente" @click="addPending" />
          </NebulaCounterBadge>
        </div>
      </div>
    </NCard>
    <NCard title="Carga y avance">
      <div class="span-all stack">
        <NebulaSkeletonGroup v-for="kind in skeletons" :key="kind" :kind="kind" :rows="2" :label="`Cargando ejemplo ${kind}`" />
        <div class="inline">
          <NebulaProgressRing size="sm" :value="progress" />
          <NebulaProgressRing :value="progress" tone="success" />
          <NebulaProgressRing size="lg" :value="progress" tone="warning" />
          <NButton size="sm" variant="bordered" @click="advance">Avanzar</NButton>
        </div>
      </div>
    </NCard>
    <NCard title="Centro de notificaciones">
      <div class="span-all inline history">
        <NebulaNotificationCenter :max-items="5" />
        <NButton variant="bordered" @click="send">Enviar aviso de ejemplo</NButton>
      </div>
    </NCard>
  </div>
</template>

<style scoped src="./kit.css"></style>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
}
.inline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-3);
}
.restore {
  align-self: flex-start;
}
</style>
