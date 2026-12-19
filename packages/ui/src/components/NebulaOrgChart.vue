<script setup lang="ts">
import { computed, nextTick, provide, ref, watch } from 'vue'
import OrgBranch from './internal/OrgBranch.vue'
import { useI18n } from '../utils/i18n'
import { orgContextKey } from '../utils/orgContext'
import { branchIds, buildOrgModel, parentMap, visibleItems, type OrgErrorReason, type OrgItem, type OrgNode } from '../utils/orgModel'
import { useRovingMarks } from '../utils/useRovingMarks'

const props = defineProps<{ nodes: OrgNode[]; expanded?: string[]; label?: string }>()
const emit = defineEmits<{
  'update:expanded': [ids: string[]]
  'node-select': [id: string]
  error: [reason: OrgErrorReason]
}>()

defineSlots<{ node?: (scope: { node: Omit<OrgNode, 'parentId'>; expanded: boolean }) => unknown }>()

const i18n = useI18n()
const local = ref<string[]>()

const model = computed(() => buildOrgModel(props.nodes))
const open = computed(() => new Set(props.expanded ?? local.value ?? branchIds(model.value.roots)))
const visible = computed(() => visibleItems(model.value.roots, open.value))
const byKey = computed(() => new Map(visible.value.map((item) => [item.key, item])))
const parents = computed(() => parentMap(model.value.roots))
const heading = computed(() => props.label || i18n.t('nebula.orgchart.label'))
const roving = useRovingMarks(() => visible.value.map((item) => item.key))

function setOpen(ids: Set<string>): void {
  const next = [...ids]
  if (props.expanded === undefined) local.value = next
  emit('update:expanded', next)
}

function toggle(item: OrgItem): void {
  const next = new Set(open.value)
  if (!next.delete(item.id)) next.add(item.id)
  setOpen(next)
}

function focus(key: string): void {
  roving.onFocus(key)
}

function moveTo(key: string): void {
  roving.focused.value = key
  void nextTick(() => roving.root.value?.querySelector<HTMLElement>(`[data-mark="${key}"]`)?.focus())
}

function descend(item: OrgItem): void {
  if (item.children.length === 0) return
  if (open.value.has(item.id)) moveTo(item.children[0].key)
  else toggle(item)
}

function ascend(item: OrgItem): void {
  if (item.children.length > 0 && open.value.has(item.id)) toggle(item)
  else {
    const parent = parents.value.get(item.key)
    if (parent) moveTo(parent.key)
  }
}

function onKeydown(event: KeyboardEvent): void {
  const target = event.target
  const item = target instanceof HTMLElement ? byKey.value.get(target.dataset.mark ?? '') : undefined
  if (!item || event.ctrlKey || event.metaKey || event.altKey) return
  if (event.key === 'ArrowRight') descend(item)
  else if (event.key === 'ArrowLeft') ascend(item)
  else if (event.key === 'Enter' || event.key === ' ') emit('node-select', item.id)
  else return roving.onKeydown(event)
  event.preventDefault()
}

const display = (item: OrgItem) => item.name || i18n.t('nebula.orgchart.untitled')

provide(orgContextKey, {
  isOpen: (id) => open.value.has(id),
  isTabbable: (key) => roving.tabbable.value === key,
  toggle,
  select: (item) => emit('node-select', item.id),
  focus,
  toggleLabel: (item) => i18n.t(open.value.has(item.id) ? 'nebula.orgchart.collapse' : 'nebula.orgchart.expand', { name: display(item) }),
  untitled: () => i18n.t('nebula.orgchart.untitled'),
})

watch(
  () => model.value.errors,
  (reasons) => {
    for (const reason of reasons) emit('error', reason)
  },
  { immediate: true },
)
</script>

<template>
  <div class="org">
    <p v-if="model.count === 0" class="empty" role="status">{{ i18n.t('nebula.orgchart.empty') }}</p>
    <div v-else :ref="(element) => (roving.root.value = element as HTMLElement | null)" class="scroll" @keydown="onKeydown">
      <OrgBranch root :items="model.roots" role="tree" :aria-label="heading">
        <template #node="slotProps"><slot name="node" v-bind="slotProps" /></template>
      </OrgBranch>
    </div>
  </div>
</template>

<style scoped>
.org {
  min-width: 0;
}
.empty {
  margin: 0;
  color: var(--text-2);
  font-size: var(--fs-sm);
}
.scroll {
  display: flex;
  overflow-x: auto;
  padding: var(--sp-3);
  border-radius: var(--r-sm);
  background: var(--card);
  box-shadow: var(--card-shadow);
}
.scroll > :deep(.level) {
  margin: 0 auto;
}
</style>
