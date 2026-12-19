<script setup lang="ts">
import { computed } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'
import { containsId, isNavigable, visibleChildren, type NavItem } from '../utils/shell/nav'
import { vCtx, type CtxSpec } from '../utils/ctx'
import { vTooltip } from '../utils/tooltip'

const props = defineProps<{
  item: NavItem
  depth: number
  collapsed: boolean
  open: ReadonlySet<string>
  activeId?: string
  forceOpen: boolean
}>()
const emit = defineEmits<{ select: [item: NavItem, anchor?: HTMLElement]; toggle: [id: string] }>()

const i18n = useI18n()
const children = computed(() => visibleChildren(props.item, props.depth))
const hasChildren = computed(() => children.value.length > 0)
const navigable = computed(() => isNavigable(props.item, props.depth))
const expanded = computed(() => hasChildren.value && !props.item.disabled && !props.collapsed && (props.forceOpen || props.open.has(props.item.id)))
const active = computed(() => props.activeId === props.item.id)
const holdsActive = computed(() => !active.value && props.activeId !== undefined && containsId(props.item, props.activeId))
const splitToggle = computed(() => !props.collapsed && hasChildren.value && navigable.value)
const inlineToggle = computed(() => !props.collapsed && hasChildren.value && !navigable.value)

function press(event: MouseEvent): void {
  if (props.collapsed || navigable.value) emit('select', props.item, event.currentTarget as HTMLElement)
  else emit('toggle', props.item.id)
}

function contextMenu(): CtxSpec {
  if (props.item.disabled) return []
  const open = { label: i18n.t('nebula.sidebar.open'), icon: 'external' as const, action: () => emit('select', props.item) }
  const group = {
    label: i18n.t(expanded.value ? 'nebula.sidebar.collapseGroup' : 'nebula.sidebar.expandGroup'),
    icon: 'updown' as const,
    action: () => emit('toggle', props.item.id),
  }
  return {
    title: props.item.label,
    items: [...(navigable.value ? [open] : []), ...(hasChildren.value && !props.collapsed && !props.forceOpen ? [group] : [])],
  }
}
</script>

<template>
  <li class="sb-node">
    <div class="sb-row">
      <button
        v-if="collapsed"
        v-ctx="contextMenu"
        v-tooltip="item.label"
        type="button"
        class="sb-item icon-only"
        :class="{ active, 'has-active': holdsActive }"
        :data-id="item.id"
        :disabled="item.disabled"
        :aria-label="item.label"
        :aria-current="active ? 'page' : undefined"
        :aria-haspopup="hasChildren ? 'menu' : undefined"
        @click="press"
      >
        <NebulaIcon v-if="item.icon" :name="item.icon" :size="20" :filled="active || holdsActive" />
        <span v-else class="sb-dot" />
      </button>
      <button
        v-else
        v-ctx="contextMenu"
        type="button"
        class="sb-item"
        :class="{ active, 'has-active': holdsActive && !expanded }"
        :style="{ '--depth': depth - 1 }"
        :data-id="item.id"
        :disabled="item.disabled"
        :aria-current="active ? 'page' : undefined"
        :aria-expanded="inlineToggle ? expanded : undefined"
        :aria-disabled="(inlineToggle && forceOpen) || undefined"
        @click="press"
      >
        <NebulaIcon v-if="item.icon" :name="item.icon" :size="20" :filled="active" />
        <span v-else class="sb-dot" />
        <span class="sb-label">{{ item.label }}</span>
        <span v-if="holdsActive && !expanded" class="sb-mark" />
        <NebulaIcon v-if="inlineToggle" name="down" :size="16" class="sb-chevron" :class="{ flip: expanded }" />
      </button>
      <button
        v-if="splitToggle"
        type="button"
        class="sb-toggle-group"
        :disabled="item.disabled"
        :aria-disabled="forceOpen || undefined"
        :aria-expanded="expanded"
        :aria-label="i18n.t(expanded ? 'nebula.sidebar.collapseItem' : 'nebula.sidebar.expandItem', { label: item.label })"
        @click="emit('toggle', item.id)"
      >
        <NebulaIcon name="down" :size="16" class="sb-chevron" :class="{ flip: expanded }" />
      </button>
    </div>
    <ul v-if="expanded" class="sb-sub">
      <NebulaSidebarNode
        v-for="child in children"
        :key="child.id"
        :item="child"
        :depth="depth + 1"
        :collapsed="collapsed"
        :open="open"
        :active-id="activeId"
        :force-open="forceOpen"
        @select="(picked, anchor) => emit('select', picked, anchor)"
        @toggle="(id) => emit('toggle', id)"
      />
    </ul>
  </li>
</template>

<style scoped>
.sb-row {
  display: flex;
  align-items: center;
  gap: var(--sp-1);
}
.sb-item {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--sp-3);
  min-width: var(--tap);
  min-height: var(--h-row);
  padding: var(--sp-1) var(--sp-3);
  padding-inline-start: calc(var(--sp-3) + var(--depth) * var(--sp-4));
  border-radius: var(--r-pill);
  font-weight: var(--fw-soft);
  color: var(--text-2);
  text-align: start;
  transition:
    box-shadow var(--dur) var(--ease-out),
    color var(--dur),
    background var(--dur);
}
.sb-sub .sb-item {
  min-height: var(--h-control-sm);
  font-size: var(--fs-sm);
}
.sb-item.icon-only {
  flex: none;
  justify-content: center;
  width: var(--h-row);
  height: var(--h-row);
  padding: 0;
  border-radius: 50%;
}
.sb-item:hover:not(:disabled) {
  color: var(--text);
  box-shadow: var(--elev-1);
}
.sb-item:active:not(:disabled) {
  box-shadow: var(--inset);
  transition-duration: var(--dur-press);
}
.sb-item.active {
  color: var(--link-strong);
  font-weight: var(--fw-bold);
  box-shadow: var(--inset);
  background: var(--primary-tint);
}
.sb-item.has-active {
  color: var(--text);
}
.sb-item:disabled {
  opacity: var(--op-disabled-item);
  cursor: not-allowed;
}
.sb-label {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
.sb-dot,
.sb-mark {
  flex: none;
  width: calc(var(--sp-1) * 1.5);
  height: calc(var(--sp-1) * 1.5);
  border-radius: 50%;
  background: currentColor;
}
.sb-dot {
  opacity: var(--op-disabled);
  margin-inline: var(--sp-2);
}
.sb-mark {
  color: var(--link);
}
.sb-toggle-group {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--h-control-sm);
  height: var(--h-control-sm);
  border-radius: 50%;
  color: var(--text-2);
}
.sb-toggle-group:hover:not(:disabled) {
  color: var(--text);
  box-shadow: var(--elev-1);
}
.sb-toggle-group:active:not(:disabled) {
  box-shadow: var(--inset);
}
.sb-toggle-group:disabled {
  opacity: var(--op-disabled-item);
  cursor: not-allowed;
}
.sb-chevron {
  transition: transform var(--dur-swing) var(--ease-spring);
}
.sb-chevron.flip {
  transform: rotate(180deg);
}
.sb-sub {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
  padding-top: var(--sp-1);
  animation: fade-in var(--dur) var(--ease-out);
}
</style>
