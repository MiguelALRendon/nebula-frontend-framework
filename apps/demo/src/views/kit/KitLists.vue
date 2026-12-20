<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  NebulaAvatar,
  NebulaBadge,
  NebulaButton,
  NebulaCard,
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
} from '@miguelalrendon/ui'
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
    <NebulaCard title="Listas" :columns="2">
      <NebulaList v-model="picked" label="Equipo de ejemplo" :items="people" selectable="multiple">
        <template #avatar="{ item }"><NebulaAvatar :name="item.title" :hue="hueOf(item.id)" :size="36" /></template>
        <template #actions="{ item }"
          ><NebulaButton size="sm" variant="bordered" icon="mail" :label="`Escribir a ${item.title}`" @click="contact(item.title)"
        /></template>
      </NebulaList>
      <div class="stack">
        <NebulaListItem title="Informe trimestral" subtitle="Elemento suelto y pulsable" meta="PDF" clickable :selected="pinned" @click="togglePinned">
          <template #avatar><NebulaAvatar name="Informe Trimestral" :size="36" /></template>
          <template #status
            ><NebulaBadge :tone="pinned ? 'success' : 'info'">{{ pinned ? 'Fijado' : 'Sin fijar' }}</NebulaBadge></template
          >
        </NebulaListItem>
        <NebulaDescriptionList :items="client" :columns="2" />
      </div>
    </NebulaCard>
    <NebulaCard title="Árboles" :columns="2">
      <NebulaTree v-model="account" v-model:expanded="open" label="Plan de cuentas" :nodes="accounts" :load-children="loadAccounts" />
      <NebulaTreeSelect v-model="chosen" label="Cuenta contable" placeholder="Elige una cuenta" :nodes="accounts" :load-children="loadAccounts" />
    </NebulaCard>
    <NebulaCard title="Transferencia y reordenamiento">
      <div class="span-all stack">
        <NebulaTransfer v-model="assigned" :items="members" :titles="['Disponibles', 'Asignados']" />
        <NebulaSortableList v-model="order" label="Fases del proyecto" />
      </div>
    </NebulaCard>
    <NebulaCard title="Estados vacíos" :columns="3">
      <NebulaEmptyState title="Sin registros" description="Crea el primero para empezar." />
      <NebulaEmptyState variant="no-results" title="Sin coincidencias" description="Prueba con otros filtros." />
      <NebulaEmptyState variant="error" title="No se pudo cargar" description="Vuelve a intentarlo.">
        <template #action><NebulaButton variant="bordered" icon="refresh" @click="retry">Reintentar</NebulaButton></template>
      </NebulaEmptyState>
    </NebulaCard>
  </div>
</template>

<style scoped src="./kit.css"></style>
