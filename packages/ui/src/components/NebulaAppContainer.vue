<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, useTemplateRef, watch } from 'vue'
import NebulaShellDrawer from './internal/NebulaShellDrawer.vue'
import NebulaSidebar from './NebulaSidebar.vue'
import NebulaTabStrip from './NebulaTabStrip.vue'
import NebulaTopbar from './NebulaTopbar.vue'
import { useI18n } from '../utils/i18n'
import { NEBULA_SHELL } from '../utils/shell/context'
import { useShellValue } from '../utils/shell/model'
import { containsId, type NavGroup, type NavItem, type ShellCrumb } from '../utils/shell/nav'
import { activate, openTab, parentOf, type CollapsedGroups, type ShellTab } from '../utils/shell/tabs'
import { BP, useMedia } from '../utils/useMedia'

defineOptions({ inheritAttrs: false })
const props = withDefaults(
  defineProps<{
    nav?: NavGroup[]
    resolveTab?: (item: NavItem) => ShellTab | null
    activeNavId?: string
    tabs?: ShellTab[]
    active?: string
    collapsedGroups?: CollapsedGroups
    sidebarCollapsed?: boolean
  }>(),
  {
    nav: () => [],
    resolveTab: (item: NavItem): ShellTab => ({ id: item.id, title: item.label, icon: item.icon }),
    activeNavId: undefined,
    tabs: undefined,
    active: undefined,
    collapsedGroups: undefined,
    sidebarCollapsed: undefined,
  },
)
const emit = defineEmits<{
  navigate: [item: NavItem]
  'crumb-click': [crumb: ShellCrumb, index: number, event: MouseEvent]
  'update:tabs': [tabs: ShellTab[]]
  'update:active': [id: string]
  'update:collapsedGroups': [collapsed: CollapsedGroups]
  'update:sidebarCollapsed': [collapsed: boolean]
}>()

const i18n = useI18n()
const list = useShellValue<ShellTab[]>(
  () => props.tabs,
  undefined,
  [],
  (value) => emit('update:tabs', value),
)
const current = useShellValue(
  () => props.active,
  undefined,
  '',
  (value) => emit('update:active', value),
)
const collapsed = useShellValue<CollapsedGroups>(
  () => props.collapsedGroups,
  undefined,
  {},
  (value) => emit('update:collapsedGroups', value),
)
const sidebarCollapsed = useShellValue(
  () => props.sidebarCollapsed,
  undefined,
  false,
  (value) => emit('update:sidebarCollapsed', value),
)

const mobile = useMedia(BP.mobile)
const tablet = useMedia(BP.tablet)
const drawerRequested = ref(false)
const drawerOpen = computed({
  get: () => mobile.value && drawerRequested.value,
  set: (value: boolean) => (drawerRequested.value = value),
})

const activeTab = computed(() => list.value.find((tab) => tab.id === current.value))
const rootTab = computed(() => {
  const tab = activeTab.value
  const parent = tab && parentOf(list.value, tab)
  return list.value.find((other) => other.id === parent) ?? tab
})
const activeNav = computed(() => props.activeNavId ?? rootTab.value?.id)
const crumbs = computed<ShellCrumb[]>(() => {
  const root = rootTab.value
  if (!root) return []
  const group = props.nav.find((entry) => entry.items.some((item) => containsId(item, root.id)))
  const mother = root === activeTab.value ? [] : [{ id: root.id, label: root.title }]
  return [...(group ? [{ label: group.label }] : []), ...mother]
})

function openFor(item: NavItem): void {
  const tab = props.resolveTab(item)
  if (!tab) return
  const tabs = openTab(list.value, tab)
  const expanded = activate(collapsed.value, tabs, tab.id)
  const unchanged = expanded === collapsed.value
  list.value = tabs
  current.value = tab.id
  if (!unchanged) collapsed.value = expanded
}

function select(item: NavItem): void {
  emit('navigate', item)
  openFor(item)
  drawerOpen.value = false
}

function openCrumb(crumb: ShellCrumb): void {
  if (list.value.some((tab) => tab.id === crumb.id)) current.value = crumb.id!
}

const content = useTemplateRef<HTMLElement>('content')
const contentLimits = ref<Record<string, string>>()
let contentObserver: ResizeObserver | undefined

function measureContent(): void {
  const rect = content.value!.getBoundingClientRect()
  const { clientWidth, clientHeight } = document.documentElement
  contentLimits.value = {
    '--shell-content-left': `${rect.left}px`,
    '--shell-content-right': `${clientWidth - rect.right}px`,
    '--shell-content-bottom': `${clientHeight - rect.bottom}px`,
  }
}

onMounted(() => {
  contentObserver = new ResizeObserver(measureContent)
  contentObserver.observe(content.value!)
  window.addEventListener('resize', measureContent)
})
onBeforeUnmount(() => {
  contentObserver?.disconnect()
  window.removeEventListener('resize', measureContent)
})

let opener: HTMLElement | null = null

function openMobileNav(): void {
  opener = document.activeElement as HTMLElement | null
  drawerOpen.value = true
}

watch(drawerOpen, async (open) => {
  if (open) return
  await nextTick()
  if (opener?.isConnected) opener.focus()
})
watch(mobile, () => (drawerRequested.value = false))
watch(tablet, (value) => (sidebarCollapsed.value = value))
onMounted(() => {
  if (tablet.value) sidebarCollapsed.value = true
})

provide(NEBULA_SHELL, {
  nav: computed(() => props.nav),
  activeNavId: activeNav,
  title: computed(() => activeTab.value?.title),
  crumbs,
  tabs: list,
  active: current,
  collapsedGroups: collapsed,
  sidebarCollapsed,
  mobile,
  mobileNavOpen: drawerOpen,
  select,
  openCrumb,
  openMobileNav,
})
</script>

<template>
  <div v-bind="$attrs" class="n-app" :class="{ mobile }" :inert="drawerOpen || undefined">
    <slot v-if="!mobile" name="sidebar"><NebulaSidebar /></slot>
    <div class="app-column">
      <slot name="topbar">
        <NebulaTopbar @crumb-click="(crumb, index, event) => emit('crumb-click', crumb, index, event)">
          <template v-if="$slots.title" #title><slot name="title" /></template>
        </NebulaTopbar>
      </slot>
      <slot name="tabs"><NebulaTabStrip /></slot>
      <main ref="content" class="app-content" :style="contentLimits" :aria-label="i18n.t('nebula.appcontainer.content')">
        <slot :tabs="list" :active="current" />
      </main>
    </div>
  </div>
  <NebulaShellDrawer v-if="drawerOpen" @close="drawerOpen = false">
    <slot name="sidebar"><NebulaSidebar /></slot>
  </NebulaShellDrawer>
</template>

<style scoped>
.n-app {
  position: relative;
  z-index: 1;
  display: flex;
  gap: var(--sp-5);
  height: 100dvh;
  padding: var(--sp-5);
  color: var(--text);
}
.app-column {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--sp-4);
  min-width: 0;
  min-height: 0;
}
.app-content {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: var(--sp-2);
}
.mobile {
  gap: 0;
  padding: var(--sp-3) var(--sp-4);
}
</style>
