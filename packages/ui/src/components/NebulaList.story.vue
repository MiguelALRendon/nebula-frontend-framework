<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaAvatar from './NebulaAvatar.vue'
import NebulaButton from './NebulaButton.vue'
import NebulaList, { type ListItemData } from './NebulaList.vue'

const items: ListItemData[] = [
  { id: 'norte', title: 'Comercializadora del Norte', subtitle: 'Monterrey', meta: 12 },
  { id: 'sur', title: 'Grupo del Sur', subtitle: 'Mérida', meta: 4 },
  { id: 'centro', title: 'Importadora del Centro y del Pacífico Sociedad Anónima de Capital Variable', subtitle: 'Guadalajara', meta: 108 },
]
const conEstado: ListItemData[] = [
  { ...items[0], status: 'pagado' },
  { ...items[1], status: 'por-vencer' },
  { ...items[2], status: 'vencido' },
]
const conDeshabilitada = items.map((item, index) => ({ ...item, disabled: index === 1 }))

const estados = [
  { id: 'basica', items, selectable: 'none' as const, chosen: [] },
  { id: 'seleccion-unica', items, selectable: 'single' as const, chosen: ['sur'] },
  { id: 'multiple', items, selectable: 'multiple' as const, chosen: [] },
  { id: 'seleccionada', items, selectable: 'multiple' as const, chosen: ['norte', 'centro'] },
  { id: 'hover', items, selectable: 'single' as const, chosen: [] },
  { id: 'foco', items, selectable: 'multiple' as const, chosen: [] },
  { id: 'deshabilitada', items: conDeshabilitada, selectable: 'multiple' as const, chosen: [] },
  { id: 'estados', items: conEstado, selectable: 'none' as const, chosen: [] },
  { id: 'cargando', items, selectable: 'none' as const, chosen: [], loading: true },
  { id: 'vacia', items: [], selectable: 'none' as const, chosen: [] },
]

const chosen = reactive(Object.fromEntries(estados.map((estado) => [estado.id, estado.chosen as string[]])))
const events = ref('')
</script>

<template>
  <Story id="nebulalist" title="NebulaList">
    <Variant v-for="estado in estados" :id="`nebulalist-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <p class="story-title">Clientes</p>
        <NebulaList
          v-model="chosen[estado.id]"
          label="Clientes"
          :items="estado.items"
          :selectable="estado.selectable"
          :loading="estado.loading"
          @activate="events = `activate:${$event}`"
        >
          <template #avatar="{ item }"><NebulaAvatar :name="item.title" /></template>
          <template #actions="{ item }">
            <NebulaButton size="sm" variant="bordered" icon="edit" :label="`Editar ${item.title}`" @click="events = `editar:${item.id}`" />
          </template>
        </NebulaList>
        <output data-testid="events">{{ events }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 36rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
output {
  display: block;
  margin-top: var(--sp-3);
  color: var(--text-2);
  font-size: var(--fs-sm);
}
</style>
