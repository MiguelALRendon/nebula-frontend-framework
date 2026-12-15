<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useTemplateRef } from 'vue'
import {
  NButton,
  NCard,
  NebulaAlert,
  NebulaBanner,
  NebulaBottomSheet,
  NebulaChip,
  NebulaContextMenu,
  NebulaCounterBadge,
  NebulaDrawer,
  NebulaHotkeysHelp,
  NebulaLightbox,
  NebulaNotificationCenter,
  NebulaPopover,
  NebulaProgressRing,
  NebulaResult,
  NebulaSkeletonGroup,
  NebulaStatusDot,
  NebulaTag,
  NebulaTour,
  NebulaWindowManager,
  confirm,
  notify,
  prompt,
  registerHotkey,
  type LightboxImage,
  type NebulaTone,
  type ResultVariant,
  type TourStep,
  type WindowSpec,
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

const drawer = ref(false)
const side = ref<'left' | 'right'>('right')
const popover = ref(false)
const rowActions = [
  { label: 'Editar', icon: 'edit' as const, action: () => notify('info', 'Editar pedido') },
  { label: 'Duplicar', icon: 'copy' as const, action: () => notify('info', 'Pedido duplicado') },
]

const sheet = ref(false)
const viewer = ref(false)
const help = ref(false)
const picture = (shape: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80" fill="gray">${shape}</svg>`)}`
const photos: LightboxImage[] = [
  { src: picture('<circle cx="60" cy="40" r="30"/>'), alt: 'Sello circular del pedido', caption: 'Sello de recepción' },
  { src: picture('<rect x="30" y="10" width="60" height="60" rx="12"/>'), alt: 'Caja del pedido', caption: 'Empaque' },
]
const shortcuts = [registerHotkey({ keys: 'Ctrl+K', label: 'Enfocar la búsqueda' }), registerHotkey({ keys: 'T', label: 'Cambiar de tema' })]
onBeforeUnmount(() => shortcuts.forEach((unregister) => unregister()))

const panes = ref<WindowSpec[]>([])
const openPanes = () =>
  (panes.value = [
    { id: 'pedido', title: 'Pedido 1042', x: 0, y: 0 },
    { id: 'entrega', title: 'Entrega del viernes', x: 120, y: 64 },
  ])

const tour = ref(false)
const tourStep = ref(0)
const tourSteps: TourStep[] = [
  { target: '.tour-open', title: 'Ventanas', text: 'Abre dos ventanas que puedes mover y redimensionar.' },
  { target: '.tour-start', title: 'Recorrido', text: 'Vuelve a empezar esta guía cuando quieras.' },
]
function startTour(): void {
  tourStep.value = 0
  tour.value = true
}

const openSheet = () => (sheet.value = true)
const closeSheet = () => (sheet.value = false)
const openViewer = () => (viewer.value = true)
const openHelp = () => (help.value = true)

function openDrawer(edge: 'left' | 'right'): void {
  side.value = edge
  drawer.value = true
}
const closeDrawer = () => (drawer.value = false)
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
    <NCard title="Panel lateral, superficie anclada y menú contextual">
      <div class="span-all stack">
        <div class="inline">
          <NButton variant="bordered" @click="openDrawer('left')">Panel a la izquierda</NButton>
          <NButton variant="bordered" @click="openDrawer('right')">Panel a la derecha</NButton>
          <NebulaPopover v-model="popover">
            <template #trigger="{ toggle }"><NButton variant="bordered" @click="toggle">Ver resumen</NButton></template>
            <p>Pedido 1042: tres partidas, entrega el viernes.</p>
          </NebulaPopover>
        </div>
        <NebulaContextMenu :items="rowActions" title="Pedido 1042">
          <p class="context-row">Pedido 1042. Abre sus acciones con clic derecho o con la tecla de menú.</p>
        </NebulaContextMenu>
        <NebulaDrawer v-model="drawer" :side="side" title="Pedido 1042">
          <p>Cliente ficticio, tres partidas y entrega programada para el viernes.</p>
          <template #footer><NButton size="sm" @click="closeDrawer">Entendido</NButton></template>
        </NebulaDrawer>
      </div>
    </NCard>
    <NCard title="Hoja inferior, vista ampliada y ayuda de atajos">
      <div class="span-all inline">
        <NButton variant="bordered" @click="openSheet">Abrir hoja</NButton>
        <NButton variant="bordered" @click="openViewer">Ver fotos</NButton>
        <NButton variant="bordered" @click="openHelp">Ver atajos</NButton>
        <NebulaBottomSheet v-model="sheet" title="Entrega del pedido 1042">
          <p>Elige cómo recibirlo. En teléfono la hoja también se cierra arrastrándola hacia abajo.</p>
          <template #footer><NButton size="sm" @click="closeSheet">Listo</NButton></template>
        </NebulaBottomSheet>
        <NebulaLightbox v-model="viewer" :images="photos" />
        <NebulaHotkeysHelp v-model="help" />
      </div>
    </NCard>
    <NCard title="Ventanas flotantes y recorrido guiado">
      <div class="span-all stack">
        <div class="inline">
          <NButton class="tour-open" variant="bordered" @click="openPanes">Abrir ventanas</NButton>
          <NButton class="tour-start" variant="bordered" @click="startTour">Iniciar recorrido</NButton>
        </div>
        <NebulaWindowManager v-model:windows="panes">
          <template #window-pedido><p>Tres partidas para el cliente ficticio.</p></template>
          <template #window-entrega><p>Entrega programada para el viernes.</p></template>
        </NebulaWindowManager>
        <NebulaTour v-model="tour" v-model:index="tourStep" :steps="tourSteps" />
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
.context-row {
  padding: var(--sp-5);
  border-radius: var(--r-md);
  background: var(--card);
  box-shadow: var(--card-shadow);
  text-align: center;
}
.restore {
  align-self: flex-start;
}
</style>
