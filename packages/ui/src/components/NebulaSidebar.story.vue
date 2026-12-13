<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaSidebar from './NebulaSidebar.vue'
import type { NavGroup } from '../utils/shell/nav'

const grupos = (bloqueado = false): NavGroup[] => [
  {
    label: 'General',
    items: [
      { id: 'inicio', label: 'Inicio', icon: 'home' },
      { id: 'actividad', label: 'Actividad', icon: 'activity', disabled: bloqueado },
    ],
  },
  {
    label: 'Análisis',
    items: [
      {
        id: 'informes',
        label: 'Informes',
        icon: 'reports',
        navigable: true,
        children: [
          { id: 'financieros', label: 'Financieros', children: [{ id: 'ingresos', label: 'Ingresos mensuales' }] },
          { id: 'operativos', label: 'Operativos' },
        ],
      },
      { id: 'clientes', label: 'Clientes', icon: 'clients', children: [{ id: 'activos', label: 'Activos' }] },
    ],
  },
]

const estados = [
  { id: 'default', active: 'inicio' },
  { id: 'colapsado', active: 'ingresos', collapsed: true },
  { id: 'busqueda', active: 'inicio', search: 'Ing' },
  { id: 'sin-resultados', active: 'inicio', search: 'zzz' },
  { id: 'flotante', active: 'ingresos', floating: true },
  { id: 'hover', active: 'inicio' },
  { id: 'foco', active: 'inicio' },
  { id: 'deshabilitado', active: 'inicio', locked: true },
]

const active = reactive<Record<string, string>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.active])))
const search = reactive<Record<string, string>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.search ?? ''])))
const collapsed = reactive<Record<string, boolean>>(Object.fromEntries(estados.map((estado) => [estado.id, !!estado.collapsed])))
const events = ref('')

function choose(estado: string, id: string): void {
  active[estado] = id
  events.value = `select:${id}`
}
</script>

<template>
  <Story id="nebulasidebar" title="NebulaSidebar">
    <Variant v-for="estado in estados" :id="`nebulasidebar-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <p class="story-title">Navegación</p>
        <div class="story-frame">
          <NebulaSidebar
            v-model:search="search[estado.id]"
            v-model:collapsed="collapsed[estado.id]"
            :groups="grupos(estado.locked)"
            :active-id="active[estado.id]"
            :floating="estado.floating"
            @select="(item) => choose(estado.id, item.id)"
          >
            <template #brand="{ collapsed: compact }">
              <strong>{{ compact ? 'N' : 'Nébula' }}</strong>
            </template>
          </NebulaSidebar>
        </div>
        <output data-testid="events">{{ events }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 24rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.story-frame {
  height: 36rem;
}
output {
  display: block;
  min-height: var(--tap);
}
</style>
