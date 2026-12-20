<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  BP,
  initials,
  useMedia,
  toggleTheme,
  NebulaLoader,
  NebulaProvider,
  NebulaAppContainer,
  NebulaSidebar,
  NebulaTopbar,
  NebulaTabStrip,
  NebulaCommandPalette,
  type DensityMode,
  type CommandAction,
  type CommandChoice,
  type NavItem,
  type NebulaLocale,
  type ShellTab,
} from '@miguelalrendon/ui'
import DemoSearchResults from '@/components/DemoSearchResults.vue'
import DemoTopbarActions from '@/components/DemoTopbarActions.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { me } from '@/data/mock'
import { nav, type DemoNavItem } from '@/data/navTree'
import { projectFilter } from '@/stores/filters'
import { newProject } from '@/stores/projectTabs'
import { ws, activate, activeTab, openView, type Tab } from '@/stores/workspace'
import { ui } from '@/stores/ui'
import { installAppContextMenu, openUserMenu } from '@/utils/appMenu'
import { views } from '@/utils/views'

const requestedDensity = new URLSearchParams(location.search).get('density')
const densityParam: DensityMode | undefined = requestedDensity === 'comfortable' || requestedDensity === 'compact' ? requestedDensity : undefined
const requestedLocale = new URLSearchParams(location.search).get('locale')
const localeParam: NebulaLocale | undefined = requestedLocale === 'es' || requestedLocale === 'en' ? requestedLocale : undefined
const regionParam = new URLSearchParams(location.search).get('region') ?? undefined
const narrow = useMedia(BP.tablet)
const query = ref('')

const parentTab = computed(() => ws.tabs.find((t) => t.id === activeTab.value.parent))
const activeNavId = computed(() => {
  const view = (parentTab.value ?? activeTab.value).view
  if (view !== 'projects' || !projectFilter.value) return view
  return `p-${projectFilter.value === 'completado' ? 'done' : projectFilter.value}`
})
const noTab = () => null

function navigate(item: NavItem) {
  const { view, filter } = item as DemoNavItem
  if (!view) return
  if (view === 'projects') projectFilter.value = filter ?? ''
  openView(view)
}
function setTabs(tabs: ShellTab[]) {
  ws.tabs = tabs as Tab[]
}

function keys(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement).tagName
  if (e.key.toLowerCase() === 't' && !e.ctrlKey && !e.metaKey && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) toggleTheme()
}
const focusSearch = () => document.getElementById('topsearch')?.focus()
const paletteActions: CommandAction[] = [
  { id: 'search', label: 'Buscar proyectos y clientes', icon: 'search', run: focusSearch },
  { id: 'theme', label: 'Cambiar de tema', icon: 'moon', run: toggleTheme },
  { id: 'new-project', label: 'Nuevo proyecto', icon: 'plus', run: newProject },
]
async function onPaletteSelect(choice: CommandChoice) {
  if (choice.kind !== 'module') return
  navigate(choice.item)
  await nextTick()
  document.querySelector<HTMLElement>('.views .pane:not([inert])')?.focus()
}
watch(
  () => localeParam ?? 'es',
  (locale) => {
    document.documentElement.lang = locale
  },
  { immediate: true },
)
let removeContextMenu: (() => void) | undefined
onMounted(() => {
  removeContextMenu = installAppContextMenu()
  window.addEventListener('keydown', keys)
})
onBeforeUnmount(() => {
  removeContextMenu?.()
  window.removeEventListener('keydown', keys)
})
</script>

<template>
  <NebulaProvider :density="densityParam" :locale="localeParam" :region="regionParam">
    <NebulaAppContainer
      v-model:sidebar-collapsed="ui.sidebarCollapsed"
      v-model:collapsed-groups="ws.collapsed"
      :nav="nav"
      :active-nav-id="activeNavId"
      :resolve-tab="noTab"
      :tabs="ws.tabs"
      :active="ws.active"
      @update:tabs="setTabs"
      @update:active="activate"
      @navigate="navigate"
    >
      <template #sidebar>
        <NebulaSidebar>
          <template #brand="{ collapsed }">
            <a class="brand" href="#" aria-label="Nébula" @click.prevent="openView('home')">
              <NebulaLoader :size="38" mode="hover" />
              <span v-if="!collapsed" class="name">Nébula</span>
            </a>
          </template>
        </NebulaSidebar>
      </template>
      <template #topbar>
        <NebulaTopbar v-model:search="query" :title="activeTab.title" search-id="topsearch" search-placeholder="Buscar proyectos y clientes…">
          <template #search-results="results"><DemoSearchResults :query="results.query" @pick="query = ''" /></template>
          <template #actions><DemoTopbarActions /></template>
          <template #user>
            <button type="button" class="me" :aria-label="`${initials(me.name)} · Menú de perfil`" aria-haspopup="menu" @click="openUserMenu"
              ><UserAvatar id="u1" :size="44"
            /></button>
          </template>
        </NebulaTopbar>
      </template>
      <template #tabs><NebulaTabStrip /></template>
      <div class="views">
        <Transition v-for="t in ws.tabs" :key="t.id" name="view">
          <section v-show="ws.active === t.id" class="pane" tabindex="-1" :aria-label="t.title" :inert="ws.active !== t.id">
            <component :is="views[t.view]" :mode="t.view" v-bind="t.params ?? {}" :tab-id="t.id" />
          </section>
        </Transition>
      </div>
    </NebulaAppContainer>
    <NebulaCommandPalette v-model:open="ui.palette" :modules="nav" :actions="paletteActions" @select="onPaletteSelect" />
  </NebulaProvider>
</template>

<style scoped>
.views {
  position: relative;
  height: 100%;
}
.pane:focus-visible {
  outline: none;
}
.pane {
  position: absolute;
  inset: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: var(--sp-2) var(--sp-2) calc(var(--sp-9) * 2);
  margin: 0 calc(var(--sp-2) * -1);
}
.brand {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  text-decoration: none;
  color: var(--text);
  border-radius: var(--r-pill);
}
.name {
  font-family: var(--font-display);
  font-weight: var(--fw-bold);
  font-size: 1.3rem;
  letter-spacing: -0.02em;
}
.me {
  border-radius: 50%;
  transition: transform var(--dur-spring) var(--ease-spring);
}
.me:hover {
  transform: scale(1.06);
}
.me:active {
  transform: scale(var(--press-scale));
}
</style>
