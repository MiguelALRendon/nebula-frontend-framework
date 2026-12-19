<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaAppContainer from './NebulaAppContainer.vue'
import NebulaButton from './NebulaButton.vue'
import type { NavGroup, NavItem } from '../utils/shell/nav'
import type { ShellTab } from '../utils/shell/tabs'

const nav: NavGroup[] = [
  {
    label: 'General',
    items: [{ id: 'inicio', label: 'Inicio', icon: 'home' }],
  },
  {
    label: 'Gestión',
    items: [
      { id: 'proyectos', label: 'Proyectos', icon: 'projects', navigable: true, children: [{ id: 'atlas', label: 'Atlas' }] },
      { id: 'clientes', label: 'Clientes', icon: 'clients' },
    ],
  },
]

const resolveTab = (item: NavItem): ShellTab => ({
  id: item.id,
  title: item.label,
  icon: item.icon,
  parent: item.id === 'atlas' ? 'proyectos' : undefined,
  closable: item.id !== 'inicio',
})

const estados = [{ id: 'default' }, { id: 'colapsado', collapsed: true }, { id: 'movil' }, { id: 'panel' }]

const tabs = reactive<Record<string, ShellTab[]>>(
  Object.fromEntries(estados.map((estado) => [estado.id, [{ id: 'inicio', title: 'Inicio', icon: 'home', closable: false }]])),
)
const active = reactive<Record<string, string>>(Object.fromEntries(estados.map((estado) => [estado.id, 'inicio'])))
const collapsed = reactive<Record<string, boolean>>(Object.fromEntries(estados.map((estado) => [estado.id, !!estado.collapsed])))
const events = ref('')
</script>

<template>
  <Story id="nebulaappcontainer" title="NebulaAppContainer">
    <Variant v-for="estado in estados" :id="`nebulaappcontainer-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <NebulaAppContainer
          v-model:tabs="tabs[estado.id]"
          v-model:active="active[estado.id]"
          v-model:sidebar-collapsed="collapsed[estado.id]"
          :nav="nav"
          :resolve-tab="resolveTab"
          @navigate="(item) => (events = `navegar:${item.id}`)"
        >
          <template #default="{ active: current }">
            <p class="story-title">Módulo activo: {{ current }}</p>
            <NebulaButton variant="bordered" size="sm" @click="events = 'modulo'">Acción del módulo</NebulaButton>
            <output data-testid="events">{{ events }}</output>
          </template>
        </NebulaAppContainer>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: 100vw;
  max-width: 100%;
  background: var(--bg);
  color: var(--text);
}
output {
  display: block;
  min-height: var(--tap);
}
</style>
