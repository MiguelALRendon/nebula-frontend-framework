<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, useId, useModel, watch } from 'vue'
import ExpandedView from './internal/ExpandedView.vue'
import NIcon from './NIcon.vue'
import NebulaFormField from './NebulaFormField.vue'
import NebulaTree, { type TreeNode } from './NebulaTree.vue'
import { useI18n } from '../utils/i18n'
import { usePopoverLayer } from '../utils/popoverLayer'
import { useChildCache } from '../utils/useChildCache'
import { usePanelSize, type PanelSize } from '../utils/usePanelSize'

const props = defineProps<{
  nodes: TreeNode[]
  label: string
  modelValue?: string | null
  loadChildren?: (node: TreeNode) => Promise<TreeNode[]>
  selectedLabel?: string
  placeholder?: string
  hint?: string
  required?: boolean
  error?: string
  disabled?: boolean
}>()
const emit = defineEmits<{
  'update:modelValue': [id: string | null]
  'load-error': [node: TreeNode, error: unknown]
}>()

const i18n = useI18n()
const value = useModel(props, 'modelValue')
const treeId = useId()
const root = ref<HTMLElement | null>(null)
const button = ref<HTMLElement | null>(null)
const pop = ref<HTMLElement | null>(null)
const panel = ref<HTMLElement | null>(null)
const view = ref<PanelSize | null>(null)
const expanded = ref<string[]>([])
const picked = ref<{ id: string; label: string } | null>(null)
const { childrenOf, fetch } = useChildCache(() => props.nodes)
const size = usePanelSize(root)
const layer = usePopoverLayer(button, pop, () => button.value?.offsetWidth ?? 0, { fitSide: true })
const open = computed(() => layer.open.value || view.value !== null)

function withLoaded(nodes: TreeNode[]): TreeNode[] {
  return nodes.map((node) => {
    const children = childrenOf(node)
    return children ? { ...node, children: withLoaded(children) } : node
  })
}

function find(nodes: TreeNode[], id: string): TreeNode | undefined {
  for (const node of nodes) {
    const found = node.id === id ? node : find(node.children ?? [], id)
    if (found) return found
  }
}

const known = computed(() => withLoaded(props.nodes))
const shown = shallowRef<TreeNode[]>([])

const display = computed(() => {
  if (value.value == null) return undefined
  const fallback = picked.value?.id === value.value ? picked.value.label : props.selectedLabel
  return find(known.value, value.value)?.label ?? fallback
})

const load = (node: TreeNode) => fetch(node, props.loadChildren!)

function focusNode(): void {
  const node = panel.value?.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]')
  node?.setAttribute('data-autofocus', '')
  node?.focus()
}

async function show(): Promise<void> {
  if (props.disabled || open.value) return
  shown.value = known.value
  if (size.value) view.value = size.value
  else await layer.show()
  await nextTick()
  focusNode()
}

async function close(): Promise<void> {
  if (view.value === null) return layer.hide()
  view.value = null
  await nextTick()
  button.value?.focus()
}

function toggle(): void {
  if (open.value) void close()
  else void show()
}

function clear(): void {
  value.value = null
  button.value?.focus()
}

function choose(node: TreeNode): void {
  if (props.disabled) return
  picked.value = { id: node.id, label: node.label }
  value.value = node.id
  void close()
}

function onEscape(event: KeyboardEvent): void {
  if (event.key !== 'Escape') return
  event.preventDefault()
  event.stopPropagation()
  layer.hide()
}

const unlisten = () => window.removeEventListener('keydown', onEscape, true)

watch(
  () => layer.open.value,
  (anchored) => (anchored ? window.addEventListener('keydown', onEscape, true) : unlisten()),
  { flush: 'sync' },
)

let growth: ResizeObserver | undefined
watch(
  () => (layer.open.value ? panel.value : null),
  (element) => {
    growth?.disconnect()
    if (!element) return
    growth = new ResizeObserver(() => layer.placement.value.flip && void layer.place())
    growth.observe(element)
  },
  { flush: 'post' },
)

watch(
  () => props.nodes,
  (nodes) => (shown.value = nodes),
)

watch(
  () => props.disabled,
  (disabled) => {
    if (disabled && open.value) void close()
  },
)

onBeforeUnmount(() => {
  unlisten()
  growth?.disconnect()
})
</script>

<template>
  <div ref="root" class="n-treeselect">
    <NebulaFormField :label="label" :hint="hint" :error="error" :required="required">
      <template #default="{ id, describedBy, invalid }">
        <div class="ts-row">
          <button
            :id="id"
            ref="button"
            class="n-picker-field ts-field"
            :class="{ invalid }"
            type="button"
            role="combobox"
            aria-haspopup="tree"
            :aria-expanded="open"
            :aria-controls="open ? treeId : undefined"
            :aria-describedby="describedBy"
            :aria-invalid="invalid || undefined"
            :aria-required="required || undefined"
            :disabled="disabled"
            @click="toggle"
            @keydown.down.prevent="show"
          >
            <span class="n-picker-value ts-value" :class="{ 'is-empty': !display }">{{
              display ?? placeholder ?? i18n.t('nebula.treeselect.placeholder')
            }}</span>
            <NIcon name="down" :size="18" class="n-picker-lead" />
          </button>
          <button
            v-if="value != null && !disabled"
            class="n-field-action ts-clear"
            type="button"
            :aria-label="i18n.t('nebula.treeselect.clear')"
            @click="clear"
          >
            <NIcon name="close" :size="16" />
          </button>
        </div>
      </template>
    </NebulaFormField>
    <Teleport to="body">
      <div
        v-if="layer.open.value"
        ref="pop"
        class="glass n-picker-pop ts-pop"
        tabindex="-1"
        :style="{
          left: `${layer.placement.value.x}px`,
          top: `${layer.placement.value.y}px`,
          width: `${layer.placement.value.width}px`,
          maxHeight: `${layer.placement.value.maxHeight}px`,
        }"
      >
        <div ref="panel">
          <NebulaTree
            :id="treeId"
            v-model:expanded="expanded"
            :nodes="shown"
            :label="label"
            :model-value="value ?? undefined"
            :load-children="loadChildren && load"
            @activate="choose"
            @load-error="(node, error) => emit('load-error', node, error)"
          />
        </div>
      </div>
    </Teleport>
    <ExpandedView :open="view !== null" :size="view ?? 'popup'" :title="label" @close="close">
      <div ref="panel">
        <NebulaTree
          :id="treeId"
          v-model:expanded="expanded"
          :nodes="shown"
          :label="label"
          :model-value="value ?? undefined"
          :load-children="loadChildren && load"
          @activate="choose"
          @load-error="(node, error) => emit('load-error', node, error)"
        />
      </div>
    </ExpandedView>
  </div>
</template>

<style scoped>
.n-treeselect {
  min-width: 0;
}
.ts-row {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
}
.ts-field {
  flex: 1;
  min-width: 0;
}
.ts-field[aria-expanded='true'] {
  box-shadow: var(--inset), var(--ring-primary);
}
.ts-field.invalid {
  box-shadow: var(--inset), var(--ring-error);
}
.ts-field:disabled {
  opacity: var(--op-disabled);
  cursor: not-allowed;
}
.ts-value {
  overflow-wrap: anywhere;
}
.ts-pop {
  padding: var(--sp-3);
}
</style>
