<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  NAvatar,
  NBadge,
  NButton,
  NCard,
  NebulaList,
  NebulaListItem,
  NebulaDescriptionList,
  NebulaTree,
  NebulaTreeSelect,
  NebulaTransfer,
  NebulaEmptyState,
  NebulaSortableList,
  notify,
  type ListItemData,
  type SortItem,
} from '@nebula/ui'
import { accounts, loadAccounts } from '@/data/kit'
import { clients, users } from '@/data/mock'

const people: ListItemData[] = users.slice(0, 4).map((user, index) => ({
  id: user.id,
  title: user.name,
  subtitle: user.role,
  meta: (index + 1) * 3,
  metaNumeric: true,
  status: index % 2 ? 'pendiente' : 'activo',
  disabled: index === 3,
}))
const picked = ref<string[]>([])
const pinned = ref(false)
const account = ref('caja')
const open = ref(['activo'])
const chosen = ref<string | null>(null)
const assigned = ref(['u1'])
const members = users.map((user) => ({ id: user.id, label: user.name }))
const order = ref<SortItem[]>([
  { id: 'brief', label: 'Recopilar requisitos' },
  { id: 'design', label: 'Diseñar la solución' },
  { id: 'build', label: 'Construir' },
  { id: 'ship', label: 'Publicar' },
])
const client = computed(() => [
  { term: 'Cliente', value: clients[0].name },
  { term: 'Ciudad', value: clients[0].city },
  { term: 'Contacto', value: clients[0].contact },
  { term: 'Proyectos', value: clients[0].projects, numeric: true },
])
const hueOf = (id: string) => users.find((user) => user.id === id)?.hue

function togglePinned() {
  pinned.value = !pinned.value
}
function contact(name: string) {
  notify('info', 'Mensaje enviado', name)
}
function retry() {
  notify('info', 'Reintentando')
}
</script>

<template>
  <div class="kit-family">
    <NCard title="Listas" :columns="2">
      <NebulaList v-model="picked" label="Equipo de ejemplo" :items="people" selectable="multiple">
        <template #avatar="{ item }"><NAvatar :name="item.title" :hue="hueOf(item.id)" :size="36" /></template>
        <template #actions="{ item }"
          ><NButton size="sm" variant="bordered" icon="mail" :label="`Escribir a ${item.title}`" @click="contact(item.title)"
        /></template>
      </NebulaList>
      <div class="stack">
        <NebulaListItem title="Informe trimestral" subtitle="Elemento suelto y pulsable" meta="PDF" clickable :selected="pinned" @click="togglePinned">
          <template #avatar><NAvatar name="Informe Trimestral" :size="36" /></template>
          <template #status
            ><NBadge :tone="pinned ? 'success' : 'neutral'">{{ pinned ? 'Fijado' : 'Sin fijar' }}</NBadge></template
          >
        </NebulaListItem>
        <NebulaDescriptionList :items="client" :columns="2" />
      </div>
    </NCard>
    <NCard title="Árboles" :columns="2">
      <NebulaTree v-model="account" v-model:expanded="open" label="Plan de cuentas" :nodes="accounts" :load-children="loadAccounts" />
      <NebulaTreeSelect v-model="chosen" label="Cuenta contable" placeholder="Elige una cuenta" :nodes="accounts" :load-children="loadAccounts" />
    </NCard>
    <NCard title="Transferencia y reordenamiento">
      <div class="span-all stack">
        <NebulaTransfer v-model="assigned" :items="members" :titles="['Disponibles', 'Asignados']" />
        <NebulaSortableList v-model="order" label="Fases del proyecto" />
      </div>
    </NCard>
    <NCard title="Estados vacíos" :columns="3">
      <NebulaEmptyState title="Sin registros" description="Crea el primero para empezar." />
      <NebulaEmptyState variant="no-results" title="Sin coincidencias" description="Prueba con otros filtros." />
      <NebulaEmptyState variant="error" title="No se pudo cargar" description="Vuelve a intentarlo.">
        <template #action><NButton variant="bordered" icon="refresh" @click="retry">Reintentar</NButton></template>
      </NebulaEmptyState>
    </NCard>
  </div>
</template>

<style scoped src="./kit.css"></style>
