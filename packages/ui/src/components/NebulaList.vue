<script lang="ts">
export interface ListItemData {
  id: string
  title: string
  subtitle?: string
  meta?: string | number
  metaNumeric?: boolean
  status?: string
  disabled?: boolean
}
</script>

<script setup lang="ts">
import { computed, ref, useModel, useSlots } from 'vue'
import NebulaBadge from './NebulaBadge.vue'
import NebulaSkeleton from './NebulaSkeleton.vue'
import NebulaListItem from './NebulaListItem.vue'
import EmptyText from './internal/EmptyText.vue'
import type { IconName } from '../icons'
import { useI18n } from '../utils/i18n'
import { hasStatus, resolveStatus } from '../utils/status'
import { clamp } from '../utils/number'

const SKELETON_ROWS = 3

const props = withDefaults(
  defineProps<{
    items: ListItemData[]
    label: string
    modelValue?: string[]
    selectable?: 'none' | 'single' | 'multiple'
    loading?: boolean
    dragging?: string | null
  }>(),
  { modelValue: () => [], selectable: 'none', loading: false },
)
const emit = defineEmits<{ 'update:modelValue': [ids: string[]]; activate: [id: string] }>()

const i18n = useI18n()
const slots = useSlots()
const selection = useModel(props, 'modelValue')
const root = ref<HTMLElement | null>(null)
const focused = ref<string | null>(null)

const listbox = computed(() => props.selectable !== 'none')
const tabStop = computed(() => {
  const ids = props.items.map((item) => item.id)
  if (focused.value !== null && ids.includes(focused.value)) return focused.value
  return ids.find((id) => selection.value.includes(id)) ?? ids[0]
})

const rows = computed(() =>
  props.items.map((item) => ({
    item,
    selected: listbox.value && selection.value.includes(item.id),
    status: item.status !== undefined && hasStatus(item.status) ? resolveStatus(item.status) : null,
  })),
)

function choose(item: ListItemData) {
  if (!listbox.value || item.disabled) return
  if (props.selectable === 'single') selection.value = [item.id]
  else selection.value = selection.value.includes(item.id) ? selection.value.filter((id) => id !== item.id) : [...selection.value, item.id]
}

function activate(item: ListItemData) {
  if (listbox.value && !item.disabled) emit('activate', item.id)
}

const rowElements = () => [...(root.value?.querySelectorAll<HTMLElement>(':scope > ul > li') ?? [])]
const focusTabStop = () =>
  rowElements()
    .find((row) => row.tabIndex === 0)
    ?.focus()

defineExpose({ rows: rowElements, focus: focusTabStop })

function focusAt(index: number) {
  const options = root.value!.querySelectorAll<HTMLElement>('[role="option"]')
  options[clamp(index, 0, options.length - 1)]?.focus()
}

const KEYS: Record<string, (index: number) => void> = {
  ArrowDown: (index) => focusAt(index + 1),
  ArrowUp: (index) => focusAt(index - 1),
  Home: () => focusAt(0),
  End: () => focusAt(props.items.length - 1),
  ' ': (index) => choose(props.items[index]),
  Enter: (index) => activate(props.items[index]),
}

function onKeydown(event: KeyboardEvent, index: number) {
  const action = KEYS[event.key]
  if (!listbox.value || !action || event.ctrlKey || event.metaKey || event.altKey) return
  event.preventDefault()
  action(index)
}
</script>

<template>
  <div ref="root" class="n-list">
    <div v-if="loading" class="list-loading" role="status" aria-busy="true">
      <span class="sr-only">{{ i18n.t('nebula.list.loading') }}</span>
      <div v-for="row in SKELETON_ROWS" :key="row" class="list-skeleton">
        <NebulaSkeleton w="60%" />
        <NebulaSkeleton w="35%" h="10px" />
      </div>
    </div>
    <EmptyText v-else-if="!items.length" class="list-empty">{{ i18n.t('nebula.list.empty') }}</EmptyText>
    <ul v-else :role="listbox ? 'listbox' : 'list'" :aria-label="label" :aria-multiselectable="selectable === 'multiple' ? 'true' : undefined">
      <li
        v-for="({ item, selected, status }, index) in rows"
        :key="item.id"
        class="n-list-row"
        :class="{ option: listbox, selected, disabled: item.disabled, dragging: dragging === item.id }"
        :role="listbox ? 'option' : 'listitem'"
        :data-id="item.id"
        :tabindex="listbox ? (item.id === tabStop ? 0 : -1) : undefined"
        :aria-selected="listbox ? selected : undefined"
        :aria-disabled="listbox && item.disabled ? 'true' : undefined"
        @click="choose(item)"
        @dblclick="activate(item)"
        @focus="focused = item.id"
        @keydown="onKeydown($event, index)"
      >
        <NebulaListItem
          :title="item.title"
          :subtitle="item.subtitle"
          :meta="item.meta"
          :meta-numeric="item.metaNumeric"
          :selected="selected"
          :disabled="item.disabled"
        >
          <template v-if="slots.avatar" #avatar>
            <slot name="avatar" :item="item" />
          </template>
          <template v-if="status" #status>
            <NebulaBadge :tone="status.tone" :icon="status.icon as IconName" size="sm">{{ i18n.t(status.labelKey) }}</NebulaBadge>
          </template>
          <template v-if="slots.actions && !listbox" #actions>
            <slot name="actions" :item="item" />
          </template>
        </NebulaListItem>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.n-list {
  min-width: 0;
  color: var(--text);
}
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
.n-list-row + .n-list-row {
  border-top: 1px solid var(--divider);
}
.option {
  cursor: pointer;
  transition: background var(--dur) var(--ease-soft);
}
.option:hover {
  background: var(--glass-hover);
}
.option:focus-visible {
  outline-offset: calc(-1 * var(--focus-w));
}
.option.selected {
  background: var(--selected-bg);
  box-shadow: var(--selected-glow);
}
.option.disabled {
  background: none;
  cursor: default;
}
.n-list-row.dragging {
  box-shadow: var(--elev-1), var(--ring-primary);
}
.list-skeleton {
  display: grid;
  align-content: center;
  gap: var(--sp-2);
  min-height: var(--h-row);
  padding: var(--sp-2) var(--sp-4);
}
</style>
