<script setup lang="ts">
import { computed, inject, nextTick, ref, useId, watch } from 'vue'
import NButton from './NButton.vue'
import NebulaTabItem from './NebulaTabItem.vue'
import NIcon from './NIcon.vue'
import { NEBULA_MENU, menuStore, type MenuItem } from '../stores/menu'
import { useI18n } from '../utils/i18n'
import { useShell } from '../utils/shell/context'
import { useShellValue } from '../utils/shell/model'
import {
  activate,
  childrenOf,
  closeOthers,
  closeRight,
  closeTab,
  duplicatedIds,
  isClosable,
  orderTabs,
  parentOf,
  toggleGroup,
  visibleTabs,
  type CollapsedGroups,
  type ShellTab,
  type TabsState,
} from '../utils/shell/tabs'
import { useLiquidIndicator } from '../utils/useLiquidIndicator'
import { vTooltip } from '../utils/tooltip'

const props = withDefaults(
  defineProps<{
    tabs?: ShellTab[]
    active?: string
    collapsedGroups?: CollapsedGroups
  }>(),
  { tabs: undefined, active: undefined, collapsedGroups: undefined },
)
const emit = defineEmits<{
  'update:tabs': [tabs: ShellTab[]]
  'update:active': [id: string]
  'update:collapsedGroups': [collapsed: CollapsedGroups]
  close: [id: string]
  'close-others': [id: string]
  'close-right': [id: string]
}>()

const i18n = useI18n()
const { openMenu } = inject(NEBULA_MENU, menuStore)
const uid = useId()
const shell = useShell()
const root = ref<HTMLElement | null>(null)
const strip = ref<HTMLElement | null>(null)

const list = useShellValue<ShellTab[]>(
  () => props.tabs,
  shell?.tabs,
  [],
  (value) => emit('update:tabs', value),
)
const current = useShellValue(
  () => props.active,
  shell?.active,
  '',
  (value) => emit('update:active', value),
)
const collapsed = useShellValue<CollapsedGroups>(
  () => props.collapsedGroups,
  shell?.collapsedGroups,
  {},
  (value) => emit('update:collapsedGroups', value),
)

const ordered = computed(() => orderTabs(list.value))
const visible = computed(() => visibleTabs(list.value, collapsed.value))
const position = computed(() => visible.value.findIndex((tab) => tab.id === current.value))
const stop = computed(() => visible.value[Math.max(0, position.value)]?.id)
const pods = computed(() =>
  ordered.value
    .filter((tab) => !parentOf(ordered.value, tab))
    .map((tab) => {
      const children = childrenOf(ordered.value, tab.id)
      const hidden = !!collapsed.value[tab.id]
      return {
        root: tab,
        count: children.length,
        hidden,
        shown: hidden ? [] : children,
        describedBy: children.length ? `${uid}-group-${tab.id}` : undefined,
      }
    }),
)

const selector = () => `[data-item="${CSS.escape(current.value)}"]`
const { style, measure, reduced } = useLiquidIndicator(strip, selector, reveal)
const backwards = ref(false)

function reveal(): void {
  const target = strip.value?.querySelector<HTMLElement>(selector())
  if (!target) return
  const frame = strip.value!.getBoundingClientRect()
  const box = target.getBoundingClientRect()
  const behavior = reduced.value ? 'auto' : 'smooth'
  if (box.left < frame.left) strip.value!.scrollBy({ left: box.left - frame.left, behavior })
  else if (box.right > frame.right) strip.value!.scrollBy({ left: box.right - frame.right, behavior })
}

watch(
  () => duplicatedIds(list.value).join(', '),
  (ids) => {
    if (ids) console.warn(`NebulaTabStrip: ids de pestaña repetidos; solo se pinta la primera de: ${ids}.`)
  },
  { immediate: true },
)
watch(current, (next, previous) => {
  const at = (id: string) => ordered.value.findIndex((tab) => tab.id === id)
  backwards.value = at(next) < at(previous)
})
watch(
  current,
  (id) => {
    const expanded = activate(collapsed.value, list.value, id)
    if (expanded !== collapsed.value) collapsed.value = expanded
  },
  { immediate: true },
)
watch(
  [current, list, collapsed],
  async () => {
    await nextTick()
    measure()
  },
  { deep: true, flush: 'post' },
)

function select(id: string): void {
  current.value = id
}

function detailsText(count: number, hidden: boolean): string {
  const key = `nebula.tabstrip.details${hidden ? 'Collapsed' : ''}${count === 1 ? 'One' : 'Many'}`
  return i18n.t(key, { n: count })
}

function tabElement(id: string): HTMLElement | null | undefined {
  return strip.value?.querySelector<HTMLElement>(`[data-item="${CSS.escape(id)}"] [role="tab"]`)
}

async function focusTab(id: string | undefined): Promise<void> {
  await nextTick()
  if (id !== undefined) tabElement(id)?.focus()
}

function apply(next: TabsState): void {
  const hadFocus = !!root.value?.contains(document.activeElement)
  const expanded = activate(collapsed.value, next.tabs, next.active)
  const unchanged = expanded === collapsed.value
  list.value = next.tabs
  current.value = next.active
  if (!unchanged) collapsed.value = expanded
  if (hadFocus) void focusTab(next.active || visibleTabs(next.tabs, expanded)[0]?.id)
}

function close(id: string): void {
  const next = closeTab(list.value, current.value, id)
  if (next.tabs === list.value) return
  apply(next)
  emit('close', id)
}

function dropOthers(id: string): void {
  apply(closeOthers(list.value, id))
  emit('close-others', id)
}

function dropRight(id: string): void {
  apply(closeRight(list.value, current.value, id))
  emit('close-right', id)
}

function toggle(id: string): void {
  const next = toggleGroup(collapsed.value, list.value, current.value, id)
  collapsed.value = next.collapsed
  if (next.active !== current.value) current.value = next.active
}

function menuFor(tab: ShellTab): { title: string; items: MenuItem[] } {
  const hasDetails = childrenOf(list.value, tab.id).length > 0
  const group: MenuItem = {
    label: i18n.t(collapsed.value[tab.id] ? 'nebula.tabstrip.showDetails' : 'nebula.tabstrip.collapseDetails'),
    icon: 'collapse',
    action: () => toggle(tab.id),
  }
  return {
    title: tab.title,
    items: [
      { label: i18n.t('nebula.tabstrip.activate'), icon: 'eye', action: () => select(tab.id) },
      ...(hasDetails ? [group] : []),
      { divider: true },
      { label: i18n.t('nebula.tabstrip.close'), icon: 'close', disabled: !isClosable(tab), action: () => close(tab.id) },
      { label: i18n.t('nebula.tabstrip.closeOthers'), icon: 'minus', action: () => dropOthers(tab.id) },
      { label: i18n.t('nebula.tabstrip.closeRight'), icon: 'right', action: () => dropRight(tab.id) },
    ],
  }
}

function openTabMenu(tab: ShellTab, anchor: HTMLElement): void {
  const rect = anchor.getBoundingClientRect()
  const menu = menuFor(tab)
  openMenu(menu.items, rect.left, rect.bottom, { title: menu.title })
}

function openAll(event: MouseEvent): void {
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const total = ordered.value.length
  openMenu(
    ordered.value.map((tab) => ({
      label: `${parentOf(ordered.value, tab) ? '↳ ' : ''}${tab.title}`,
      icon: tab.icon,
      checked: tab.id === current.value,
      action: () => select(tab.id),
    })),
    rect.right,
    rect.bottom,
    { align: 'right', title: i18n.t(total === 1 ? 'nebula.tabstrip.openOne' : 'nebula.tabstrip.openMany', { n: total }) },
  )
}

function step(offset: number): void {
  const tab = visible.value[position.value + offset]
  if (tab) select(tab.id)
}

function move(id: string): void {
  select(id)
  void focusTab(id)
}

const KEYS: Record<string, (at: number, length: number) => number> = {
  ArrowRight: (at, length) => (at + 1) % length,
  ArrowLeft: (at, length) => (at - 1 + length) % length,
  Home: () => 0,
  End: (_, length) => length - 1,
}

function keydown(tab: ShellTab, event: KeyboardEvent): void {
  const target = KEYS[event.key]
  if (target) {
    const at = visible.value.findIndex((other) => other.id === tab.id)
    move(visible.value[target(at, visible.value.length)].id)
  } else if (event.key === 'Delete') close(tab.id)
  else if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) openTabMenu(tab, event.currentTarget as HTMLElement)
  else return
  event.preventDefault()
}

function wheel(event: WheelEvent): void {
  if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
  strip.value!.scrollBy({ left: event.deltaY })
  event.preventDefault()
}
</script>

<template>
  <div ref="root" class="n-tabs">
    <NButton
      class="tabs-nav"
      icon="left"
      variant="bordered"
      size="sm"
      :label="i18n.t('nebula.tabstrip.previous')"
      :disabled="position <= 0"
      @click="step(-1)"
    />
    <div ref="strip" class="strip" @wheel="wheel">
      <span class="liquid" :class="{ back: backwards }" :style="style" aria-hidden="true" />
      <div class="tablist" role="tablist" :aria-label="i18n.t('nebula.tabstrip.label')">
        <div v-for="pod in pods" :key="pod.root.id" class="pod" :class="{ grouped: pod.count }">
          <NebulaTabItem
            :tab="pod.root"
            :selected="current === pod.root.id"
            :focusable="stop === pod.root.id"
            :described-by="pod.describedBy"
            :menu="() => menuFor(pod.root)"
            @select="select(pod.root.id)"
            @close="close(pod.root.id)"
            @key="(event) => keydown(pod.root, event)"
          />
          <template v-if="pod.count">
            <button
              type="button"
              class="group-toggle"
              tabindex="-1"
              aria-hidden="true"
              :title="i18n.t(pod.hidden ? 'nebula.tabstrip.showDetails' : 'nebula.tabstrip.collapseDetails')"
              @mousedown.prevent
              @click="toggle(pod.root.id)"
            >
              <span v-if="pod.hidden" class="group-count">{{ pod.count }}</span>
              <NIcon v-else name="left" :size="15" :stroke="3" />
            </button>
            <NebulaTabItem
              v-for="child in pod.shown"
              :key="child.id"
              child
              :tab="child"
              :selected="current === child.id"
              :focusable="stop === child.id"
              :menu="() => menuFor(child)"
              @select="select(child.id)"
              @close="close(child.id)"
              @key="(event) => keydown(child, event)"
            />
          </template>
        </div>
      </div>
    </div>
    <template v-for="pod in pods" :key="pod.root.id">
      <span v-if="pod.describedBy" :id="pod.describedBy" class="sr-only">{{ detailsText(pod.count, pod.hidden) }}</span>
    </template>
    <NButton
      class="tabs-nav"
      icon="right"
      variant="bordered"
      size="sm"
      :label="i18n.t('nebula.tabstrip.next')"
      :disabled="position >= visible.length - 1"
      @click="step(1)"
    />
    <NButton
      v-tooltip="i18n.t('nebula.tabstrip.allHint')"
      class="tabs-all"
      icon="updown"
      variant="bordered"
      size="sm"
      :label="i18n.t('nebula.tabstrip.all', { n: ordered.length })"
      :disabled="!ordered.length"
      @click="openAll"
    />
  </div>
</template>

<style scoped>
.n-tabs {
  container-type: inline-size;
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  min-width: 0;
  color: var(--text);
}
.strip {
  position: relative;
  flex: 1;
  min-width: 0;
  padding: var(--sp-2);
  overflow-x: auto;
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: var(--inset);
  scrollbar-width: none;
}
.strip::-webkit-scrollbar {
  display: none;
}
.liquid {
  position: absolute;
  z-index: 0;
  top: var(--sp-2);
  bottom: var(--sp-2);
  left: 0;
  border-radius: var(--r-pill);
  background: var(--primary-tint);
  box-shadow: var(--elev-2), var(--ring-primary);
  pointer-events: none;
  transition:
    transform var(--dur-organic) var(--ease-spring),
    width var(--dur-spring) var(--ease-spring),
    opacity var(--dur);
}
.liquid.back {
  transition:
    transform var(--dur-spring) var(--ease-spring),
    width var(--dur-organic) var(--ease-spring),
    opacity var(--dur);
}
.tablist {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  width: max-content;
  min-width: 100%;
}
.pod {
  position: relative;
  z-index: 1;
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--sp-2);
  border-radius: var(--r-pill);
}
.pod.grouped {
  background: var(--primary-tint);
}
.group-toggle {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--h-control-sm);
  height: var(--h-control-sm);
  border-radius: 50%;
  background: var(--surface);
  box-shadow: var(--elev-1), var(--ring-primary);
  color: var(--link-strong);
}
.group-toggle:hover {
  box-shadow: var(--elev-2), var(--ring-primary);
}
.group-toggle:active {
  box-shadow: var(--inset), var(--ring-primary);
  transform: scale(var(--press-scale));
}
.group-count {
  font-size: var(--fs-xs);
  font-weight: var(--fw-heavy);
  font-variant-numeric: tabular-nums;
}
@container (max-width: 30rem) {
  .tabs-nav,
  .group-toggle,
  .pod :deep(.tab-item:not(.on)),
  .pod:not(:has(.tab-item.on)) {
    display: none;
  }
  .tablist {
    width: auto;
  }
  .pod {
    flex: 1;
    min-width: 0;
  }
  .pod :deep(.tab-item) {
    flex: 1;
    max-width: none;
  }
  .pod :deep(.tab) {
    justify-content: center;
  }
}
</style>
