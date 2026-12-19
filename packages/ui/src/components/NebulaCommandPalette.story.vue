<script setup lang="ts">
import { reactive } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaCommandPalette from './NebulaCommandPalette.vue'
import NebulaProvider from './NebulaProvider.vue'
import type { CommandAction } from '../utils/commandSearch'
import type { NavGroup } from '../utils/shell/nav'

const modules: NavGroup[] = [
  {
    label: 'General',
    items: [
      { id: 'home', label: 'Inicio', icon: 'home' },
      { id: 'calendar', label: 'Calendario', icon: 'calendar' },
      { id: 'blocked', label: 'Archivo histórico', icon: 'archive', disabled: true },
    ],
  },
  {
    label: 'Gestión',
    items: [
      {
        id: 'reports',
        label: 'Informes',
        icon: 'reports',
        navigable: true,
        children: [
          { id: 'income', label: 'Ingresos mensuales' },
          { id: 'costs', label: 'Costos por proyecto' },
        ],
      },
      { id: 'clients', label: 'Clientes', icon: 'clients' },
    ],
  },
]
const actions: CommandAction[] = [
  { id: 'theme', label: 'Cambiar de tema', icon: 'sun', run: () => undefined },
  { id: 'new', label: 'Crear un proyecto nuevo', icon: 'plus', run: () => undefined },
]
const long: CommandAction[] = [{ id: 'long', label: 'Acción con un nombre larguísimo ' + 'y'.repeat(180), run: () => undefined }]
const many: CommandAction[] = Array.from({ length: 3000 }, (_, index) => ({ id: `a${index}`, label: `Acción de ejemplo ${index + 1}`, run: () => undefined }))

const cases = [
  { id: 'cerrada', open: false, modules, actions, hotkey: 'mod+k' },
  { id: 'abierta', open: true, modules, actions, hotkey: '' },
  { id: 'sin-resultados', open: true, modules: [] as NavGroup[], actions: [] as CommandAction[], hotkey: '' },
  { id: 'ingles', open: true, modules, actions, hotkey: '', locale: 'en' },
  { id: 'extremo', open: true, modules, actions: long, hotkey: '' },
  { id: 'muchas', open: true, modules, actions: many, hotkey: '' },
] as const

const opened = reactive<Record<string, boolean>>(Object.fromEntries(cases.map((item) => [item.id, item.open])))
</script>

<template>
  <Story id="nebulacommandpalette" title="NebulaCommandPalette">
    <Variant v-for="item in cases" :id="`nebulacommandpalette-${item.id}`" :key="item.id" :title="item.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="'locale' in item ? item.locale : 'es'" />
        <NebulaButton @click="opened[item.id] = true">Abrir</NebulaButton>
        <NebulaCommandPalette v-model:open="opened[item.id]" :modules="item.modules" :actions="item.actions" :hotkey="item.hotkey" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 40rem);
  min-height: 24rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
