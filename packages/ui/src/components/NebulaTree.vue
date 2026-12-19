<script lang="ts">
export interface TreeNode {
  id: string
  label: string
  children?: TreeNode[]
  hasChildren?: boolean
  disabled?: boolean
}
</script>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, shallowReactive, useModel, watch } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import NebulaLoader from './NebulaLoader.vue'
import EmptyText from './internal/EmptyText.vue'
import { useI18n } from '../utils/i18n'
import { useDuplicateWarning } from '../utils/list'
import { useChildCache } from '../utils/useChildCache'
import { clamp } from '../utils/number'

interface Row {
  node: TreeNode
  level: number
  parent: string | null
  size: number
  position: number
  expandable: boolean
  open: boolean
}

const props = defineProps<{
  nodes: TreeNode[]
  label: string
  modelValue?: string
  expanded?: string[]
  loadChildren?: (node: TreeNode) => Promise<TreeNode[]>
}>()
const emit = defineEmits<{
  'update:modelValue': [id: string]
  'update:expanded': [ids: string[]]
  'load-error': [node: TreeNode, error: unknown]
  activate: [node: TreeNode]
}>()

const i18n = useI18n()
const selection = useModel(props, 'modelValue')
const root = ref<HTMLElement | null>(null)
const focused = ref<string | null>(null)
const opened = shallowReactive(new Set<string>(props.expanded))
const pending = shallowReactive(new Set<string>())
const failed = shallowReactive(new Set<string>())
const generation = ref(0)

const { childrenOf, fetch } = useChildCache(() => props.nodes)

function flatten(nodes: TreeNode[], level: number, parent: string | null, seen: Set<string>, repeated: Set<string>): Row[] {
  const own = nodes.filter((node) => {
    if (!seen.has(node.id)) return !!seen.add(node.id)
    repeated.add(node.id)
    return false
  })
  return own.flatMap((node, index) => {
    const children = childrenOf(node)
    const expandable = children ? children.length > 0 : !!node.hasChildren
    const open = expandable && opened.has(node.id)
    const row: Row = { node, level, parent, size: own.length, position: index + 1, expandable, open }
    return open && children ? [row, ...flatten(children, level + 1, node.id, seen, repeated)] : [row]
  })
}

const tree = computed(() => {
  const repeated = new Set<string>()
  return { rows: flatten(props.nodes, 1, null, new Set(), repeated), repeated: [...repeated] }
})
const rows = computed(() => tree.value.rows)
useDuplicateWarning('NebulaTree', () => tree.value.repeated)

const parents = computed(() => {
  const map = new Map<string, string | null>()
  const visit = (nodes: TreeNode[], parent: string | null) =>
    nodes.forEach((node) => {
      if (map.has(node.id)) return
      map.set(node.id, parent)
      visit(childrenOf(node) ?? [], node.id)
    })
  visit(props.nodes, null)
  return map
})

const tabStop = computed(() => {
  const visible = new Set(rows.value.map((row) => row.node.id))
  for (let id: string | null | undefined = focused.value ?? selection.value; id != null; id = parents.value.get(id)) if (visible.has(id)) return id
  return rows.value[0]?.node.id
})

async function load(node: TreeNode) {
  if (!props.loadChildren || childrenOf(node) || pending.has(node.id)) return
  const run = generation.value
  failed.delete(node.id)
  pending.add(node.id)
  try {
    await fetch(node, props.loadChildren)
  } catch (error) {
    if (run !== generation.value) return
    failed.add(node.id)
    collapse(node.id)
    emit('load-error', node, error)
  } finally {
    if (run === generation.value) pending.delete(node.id)
  }
}

function expand(id: string) {
  if (opened.has(id)) return
  opened.add(id)
  emit('update:expanded', [...opened])
}

function collapse(id: string) {
  if (opened.delete(id)) emit('update:expanded', [...opened])
}

function toggle(row: Row) {
  if (row.open) collapse(row.node.id)
  else expand(row.node.id)
}

function select(node: TreeNode) {
  if (node.disabled) return
  selection.value = node.id
  emit('activate', node)
}

const unloaded = () => rows.value.filter((row) => row.open && row.node.hasChildren && !childrenOf(row.node))
const loadOpen = () => unloaded().forEach((row) => load(row.node))

watch(() => [generation.value, ...unloaded().map((row) => row.node.id)].join('\u0000'), loadOpen, { immediate: true })

watch(
  () => props.expanded?.join('\u0000'),
  () => {
    opened.clear()
    props.expanded?.forEach((id) => opened.add(id))
  },
)

watch(
  () => props.nodes,
  () => {
    generation.value += 1
    pending.clear()
    failed.clear()
  },
  { flush: 'sync' },
)

onBeforeUnmount(() => (generation.value += 1))

const rowElements = () => [...root.value!.querySelectorAll<HTMLElement>('[role="treeitem"]')]
const focusAt = (index: number) => rowElements()[clamp(index, 0, rows.value.length - 1)]?.focus()
const focusId = (id: string | null | undefined) =>
  rowElements()
    .find((element) => element.dataset.id === id)
    ?.focus()

watch(rows, async (next) => {
  const active = document.activeElement as HTMLElement | null
  if (!active || !root.value?.contains(active) || next.some((row) => row.node.id === active.dataset.id)) return
  await nextTick()
  focusId(tabStop.value)
})

const KEYS: Record<string, (row: Row, index: number) => void> = {
  ArrowDown: (_, index) => focusAt(index + 1),
  ArrowUp: (_, index) => focusAt(index - 1),
  Home: () => focusAt(0),
  End: () => focusAt(rows.value.length - 1),
  ArrowRight: (row, index) => {
    if (!row.expandable) return
    if (!row.open) expand(row.node.id)
    else if (rows.value[index + 1]?.parent === row.node.id) focusAt(index + 1)
  },
  ArrowLeft: (row) => {
    if (row.open) collapse(row.node.id)
    else focusId(row.parent)
  },
  Enter: (row) => select(row.node),
  ' ': (row) => select(row.node),
  '*': (row) => rows.value.filter((other) => other.parent === row.parent && other.expandable).forEach((other) => expand(other.node.id)),
}

function onKeydown(event: KeyboardEvent) {
  const id = (event.target as HTMLElement).dataset.id
  const index = rows.value.findIndex((row) => row.node.id === id)
  const action = KEYS[event.key]
  if (index < 0 || !action || event.ctrlKey || event.metaKey || event.altKey) return
  event.preventDefault()
  action(rows.value[index], index)
}
</script>

<template>
  <div ref="root" class="n-tree" @keydown="onKeydown">
    <EmptyText v-if="!nodes.length" class="tree-empty">{{ i18n.t('nebula.tree.empty') }}</EmptyText>
    <ul v-else role="tree" :aria-label="label">
      <li
        v-for="row in rows"
        :key="row.node.id"
        class="tree-row"
        :class="{ selected: selection === row.node.id, disabled: row.node.disabled }"
        role="treeitem"
        :data-id="row.node.id"
        :style="{ '--level': row.level - 1 }"
        :tabindex="row.node.id === tabStop ? 0 : -1"
        :aria-level="row.level"
        :aria-setsize="row.size"
        :aria-posinset="row.position"
        :aria-expanded="row.expandable ? row.open : undefined"
        :aria-selected="selection === row.node.id"
        :aria-disabled="row.node.disabled ? 'true' : undefined"
        :aria-busy="pending.has(row.node.id) ? 'true' : undefined"
        @click="select(row.node)"
        @focus="focused = row.node.id"
      >
        <span v-if="row.expandable" class="tree-toggle" :class="{ open: row.open }" aria-hidden="true" @click.stop="toggle(row)">
          <NebulaIcon name="right" :size="16" />
        </span>
        <span v-else class="tree-toggle leaf" aria-hidden="true" />
        <NebulaIcon class="tree-kind" :name="row.expandable ? 'folder' : 'file'" :size="18" />
        <span class="tree-content">
          <slot name="node" :node="row.node" :level="row.level" :expanded="row.open" :selected="selection === row.node.id">{{ row.node.label }}</slot>
        </span>
        <NebulaLoader v-if="pending.has(row.node.id)" :size="20" :label="i18n.t('nebula.tree.loading')" />
        <span v-if="failed.has(row.node.id)" class="tree-error">
          <NebulaIcon name="error" :size="16" />
          {{ i18n.t('nebula.tree.loadError') }}
        </span>
      </li>
    </ul>
    <p class="sr-only" role="status">{{ failed.size ? i18n.t('nebula.tree.loadError') : pending.size ? i18n.t('nebula.tree.loading') : '' }}</p>
  </div>
</template>

<style scoped>
.n-tree {
  min-width: 0;
  color: var(--text);
}
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
.tree-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2);
  min-height: var(--h-row);
  padding: var(--sp-1) var(--sp-3);
  padding-inline-start: calc(var(--sp-3) + var(--level) * var(--sp-5));
  border-radius: var(--r-sm);
  cursor: pointer;
  transition: background var(--dur) var(--ease-soft);
}
.tree-row:hover {
  background: var(--glass-hover);
}
.tree-row:focus-visible {
  outline-offset: calc(-1 * var(--focus-w));
}
.tree-row.selected {
  background: var(--selected-bg);
  box-shadow: var(--selected-glow);
}
.tree-row.disabled {
  opacity: var(--op-disabled-item);
  cursor: default;
}
.tree-toggle {
  display: inline-grid;
  flex: none;
  place-items: center;
  min-width: var(--tap);
  min-height: var(--tap);
  border-radius: 50%;
  color: var(--text-2);
}
.tree-toggle .n-icon {
  transition: transform var(--dur) var(--ease-soft);
}
.tree-toggle.open .n-icon {
  transform: rotate(90deg);
}
.tree-toggle:not(.leaf):hover {
  background: var(--glass-hover);
}
.tree-kind {
  color: var(--text-2);
}
.tree-content {
  flex: 1 1 6rem;
  min-width: 0;
  overflow-wrap: anywhere;
}
.tree-error {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  color: var(--danger-text);
  font-size: var(--fs-sm);
}
</style>
