<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaTabStrip from './NebulaTabStrip.vue'
import type { CollapsedGroups, ShellTab } from '../utils/shell/tabs'

const grupo = (): ShellTab[] => [
  { id: 'inicio', title: 'Inicio', icon: 'home', closable: false },
  { id: 'proyectos', title: 'Proyectos', icon: 'projects' },
  { id: 'atlas', title: 'Atlas', icon: 'folder', parent: 'proyectos' },
  { id: 'boreal', title: 'Boreal', icon: 'folder', parent: 'proyectos' },
  { id: 'clientes', title: 'Clientes', icon: 'clients' },
]
const muchas = (): ShellTab[] => [
  ...grupo(),
  ...Array.from({ length: 25 }, (_, index) => ({ id: `doc-${index + 1}`, title: `Documento ${index + 1}`, icon: 'copy' as const })),
]

const estados: { id: string; active: string; collapsed?: CollapsedGroups; tabs: () => ShellTab[] }[] = [
  { id: 'una', active: 'inicio', tabs: () => grupo().slice(0, 1) },
  { id: 'grupo', active: 'proyectos', tabs: grupo },
  { id: 'colapsado', active: 'clientes', collapsed: { proyectos: true }, tabs: grupo },
  { id: 'desbordado', active: 'doc-20', tabs: muchas },
  { id: 'hover', active: 'inicio', tabs: grupo },
  { id: 'foco', active: 'inicio', tabs: grupo },
]

const tabs = reactive<Record<string, ShellTab[]>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.tabs()])))
const active = reactive<Record<string, string>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.active])))
const collapsed = reactive<Record<string, CollapsedGroups>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.collapsed ?? {}])))
const events = ref('')
</script>

<template>
  <Story id="nebulatabstrip" title="NebulaTabStrip">
    <Variant v-for="estado in estados" :id="`nebulatabstrip-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <p class="story-title">Pestañas de trabajo</p>
        <NebulaTabStrip
          v-model:tabs="tabs[estado.id]"
          v-model:active="active[estado.id]"
          v-model:collapsed-groups="collapsed[estado.id]"
          @close="(id) => (events = `cerrar:${id}`)"
          @close-others="(id) => (events = `demas:${id}`)"
          @close-right="(id) => (events = `derecha:${id}`)"
        />
        <output data-testid="events">{{ events }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 60rem);
  min-height: 22rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
output {
  display: block;
  min-height: var(--tap);
}
</style>
