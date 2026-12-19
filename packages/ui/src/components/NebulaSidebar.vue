<script setup lang="ts">
import { computed, inject, nextTick, reactive, ref, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaSearchInput from './NebulaSearchInput.vue'
import NebulaSidebarNode from './NebulaSidebarNode.vue'
import { NEBULA_MENU, menuStore, type MenuItem } from '../stores/menu'
import { useI18n } from '../utils/i18n'
import { useShell } from '../utils/shell/context'
import { useShellValue } from '../utils/shell/model'
import { ancestorsOf, filterNav, flattenNav, hiddenByDepth, isNavigable, visibleChildren, type NavGroup, type NavItem } from '../utils/shell/nav'
import { vTooltip } from '../utils/tooltip'

const props = withDefaults(
  defineProps<{
    groups?: NavGroup[]
    activeId?: string
    floating?: boolean
    collapsed?: boolean
    search?: string
  }>(),
  { groups: undefined, activeId: undefined, floating: undefined, collapsed: undefined, search: undefined },
)
const emit = defineEmits<{
  select: [item: NavItem]
  'update:collapsed': [collapsed: boolean]
  'update:search': [search: string]
}>()

const i18n = useI18n()
const shell = useShell()
const { openMenu } = inject(NEBULA_MENU, menuStore)
const root = ref<HTMLElement | null>(null)

const query = useShellValue(
  () => props.search,
  undefined,
  '',
  (value) => emit('update:search', value),
)
const collapsedValue = useShellValue(
  () => props.collapsed,
  shell?.sidebarCollapsed,
  false,
  (value) => emit('update:collapsed', value),
)
const groups = computed(() => props.groups ?? shell?.nav.value ?? [])
const activeId = computed(() => props.activeId ?? shell?.activeNavId.value)
const floating = computed(() => props.floating ?? shell?.floating?.value ?? false)
const compact = computed(() => !floating.value && collapsedValue.value)
const searching = computed(() => !compact.value && query.value.trim() !== '')
const visible = computed(() => (searching.value ? filterNav(groups.value, query.value) : groups.value))
const emptyMessage = computed(() => (searching.value && !visible.value.length ? i18n.t('nebula.sidebar.noResults', { query: query.value.trim() }) : ''))

const opened = reactive(new Set<string>())
watch(
  () => ancestorsOf(groups.value, activeId.value).join('\u0000'),
  () => ancestorsOf(groups.value, activeId.value).forEach((id) => opened.add(id)),
  { immediate: true },
)
const openedByDefault = computed(() => flattenNav(groups.value.flatMap((group) => group.items)).filter(({ item }) => item.expanded))
watch(
  () => openedByDefault.value.map(({ item }) => item.id).join('\u0000'),
  () => openedByDefault.value.forEach(({ item }) => opened.add(item.id)),
  { immediate: true },
)
watch(
  () => hiddenByDepth(groups.value).join(', '),
  (hidden) => {
    if (hidden) console.warn(`NebulaSidebar: solo se muestran tres niveles; sin pintar: ${hidden}.`)
  },
  { immediate: true },
)

function toggle(id: string): void {
  if (searching.value) return
  if (!opened.delete(id)) opened.add(id)
}

function choose(item: NavItem): void {
  const reachable = flattenNav(groups.value.flatMap((group) => group.items)).find((entry) => entry.item.id === item.id)
  if (!reachable || reachable.item.disabled) return
  if (reachable.item.expandOnSelect) opened.add(item.id)
  emit('select', item)
  shell?.select(item)
}

function openBranch(item: NavItem, anchor: HTMLElement): void {
  const entries: MenuItem[] = flattenNav([item]).map(({ item: entry, level }) => ({
    label: `${'— '.repeat(Math.max(0, level - 2))}${entry.label}`,
    icon: entry.icon,
    disabled: entry.disabled || !isNavigable(entry, level),
    action: () => choose(entry),
  }))
  const [own, ...rest] = entries
  const rect = anchor.getBoundingClientRect()
  openMenu([own, { divider: true }, ...rest], rect.right, rect.top, { title: item.label })
}

function select(item: NavItem, anchor?: HTMLElement): void {
  if (anchor && compact.value && visibleChildren(item, 1).length) openBranch(item, anchor)
  else choose(item)
}

async function openSearch(): Promise<void> {
  collapsedValue.value = false
  await nextTick()
  root.value?.querySelector<HTMLInputElement>('input[type="search"]')?.focus()
}
</script>

<template>
  <nav ref="root" class="n-sidebar" :class="{ collapsed: compact, floating }" :aria-label="i18n.t('nebula.sidebar.label')">
    <div class="sb-top">
      <div v-if="$slots.brand" class="sb-brand"><slot name="brand" :collapsed="compact" /></div>
      <NebulaButton
        v-if="!floating"
        v-tooltip="i18n.t(compact ? 'nebula.sidebar.expandBar' : 'nebula.sidebar.collapseBar')"
        class="sb-collapse"
        :icon="compact ? 'expand' : 'collapse'"
        variant="bordered"
        size="sm"
        :label="i18n.t(compact ? 'nebula.sidebar.expandBar' : 'nebula.sidebar.collapseBar')"
        @click="collapsedValue = !compact"
      />
    </div>

    <NebulaButton
      v-if="compact"
      v-tooltip="i18n.t('nebula.sidebar.search')"
      class="sb-search-mini"
      icon="search"
      variant="bordered"
      :label="i18n.t('nebula.sidebar.search')"
      @click="openSearch"
    />
    <NebulaSearchInput
      v-else
      v-model="query"
      class="sb-search"
      :label="i18n.t('nebula.sidebar.search')"
      :placeholder="i18n.t('nebula.sidebar.searchPlaceholder')"
      :debounce="0"
      shortcut=""
    />

    <div class="sb-scroll">
      <section v-for="group in visible" :key="group.label" class="sb-group">
        <hr v-if="compact" class="sb-divider" />
        <h2 v-else class="sb-heading">{{ group.label }}</h2>
        <ul class="sb-list" :aria-label="group.label">
          <NebulaSidebarNode
            v-for="item in group.items"
            :key="item.id"
            :item="item"
            :depth="1"
            :collapsed="compact"
            :open="opened"
            :active-id="activeId"
            :force-open="searching"
            @select="select"
            @toggle="toggle"
          />
        </ul>
      </section>
      <p class="sb-none" :class="{ 'sr-only': !emptyMessage }" role="status">{{ emptyMessage }}</p>
    </div>
  </nav>
</template>

<style scoped>
.n-sidebar {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  width: var(--shell-sidebar-w);
  max-width: 100%;
  height: 100%;
  min-height: 0;
  padding: var(--sp-5) var(--sp-4);
  overflow: hidden;
  border-radius: var(--r-card);
  background: var(--card);
  color: var(--text);
  box-shadow: var(--card-shadow);
  transition: width var(--dur-organic) var(--ease-out);
}
.n-sidebar.collapsed {
  align-items: center;
  width: var(--shell-sidebar-collapsed-w);
  padding-inline: var(--sp-3);
}
.n-sidebar.floating {
  width: 100%;
  background: transparent;
  box-shadow: none;
}
.sb-top {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--sp-2);
  padding-inline: var(--sp-1);
}
.sb-brand {
  flex: 1;
  min-width: 0;
}
.collapsed .sb-top {
  flex-direction: column;
  padding: 0;
}
.sb-scroll {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--sp-4);
  min-height: 0;
  align-self: stretch;
  overflow: hidden auto;
  padding: var(--sp-1);
}
.sb-heading {
  margin-bottom: var(--sp-2);
  padding-inline: var(--sp-3);
  font-family: var(--font-ui);
  font-size: var(--fs-xs);
  font-weight: var(--fw-bold);
  letter-spacing: 0.09em;
  text-transform: uppercase;
  overflow-wrap: anywhere;
  color: var(--text-3);
}
.sb-list {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
}
.collapsed .sb-list {
  align-items: center;
}
.sb-divider {
  height: var(--shell-line);
  margin: 0 var(--sp-3) var(--sp-3);
  border: 0;
  background: var(--divider);
}
.sb-none {
  padding: var(--sp-3);
  font-size: var(--fs-sm);
  overflow-wrap: anywhere;
  color: var(--text-2);
}
</style>
