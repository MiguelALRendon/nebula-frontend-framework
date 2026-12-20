<script lang="ts">
import { useLayer } from '../utils/layers'
export interface SortItem {
  id: string
  label: string
}
</script>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, useModel, watch } from 'vue'
import ExpandedView from './internal/ExpandedView.vue'
import NebulaButton from './NebulaButton.vue'
import NebulaIcon from './NebulaIcon.vue'
import NebulaEmptyState from './NebulaEmptyState.vue'
import NebulaListItem from './NebulaListItem.vue'
import { useI18n } from '../utils/i18n'
import { moveItem, occurrenceKeys, repeatedIds, useDuplicateWarning } from '../utils/list'
import { clamp } from '../utils/number'
import { formatNumber } from '../utils/region'
import { usePanelSize, type PanelSize } from '../utils/usePanelSize'
import { useReorderDrag } from '../utils/useReorderDrag'

const props = defineProps<{ modelValue: SortItem[]; label: string; disabled?: boolean; maxHeight?: string }>()
const emit = defineEmits<{
  'update:modelValue': [items: SortItem[]]
  reorder: [move: { id: string; from: number; to: number }]
}>()

const i18n = useI18n()
const helpId = useId()
const model = useModel(props, 'modelValue')
const root = ref<HTMLElement | null>(null)
const scroller = ref<HTMLElement | null>(null)
const list = ref<HTMLElement | null>(null)
const taken = ref<number | null>(null)
const preview = ref<SortItem[] | null>(null)
const view = ref<PanelSize | null>(null)
const overflows = ref(false)
const announcement = ref('')
const size = usePanelSize(root)

const rowElements = () => [...list.value!.children]
const { dragging, over, start, cancel } = useReorderDrag(rowElements, drop)

const keysOf = (items: SortItem[]) => occurrenceKeys(items.map((item) => item.id))
useDuplicateWarning('NebulaSortableList', () => repeatedIds(model.value.map((item) => item.id)))

const shown = computed(() => {
  if (dragging.value !== null && over.value !== null) return moveItem(model.value, keysOf(model.value).indexOf(dragging.value), over.value)
  return preview.value ?? model.value
})
const entries = computed(() => {
  const keys = keysOf(shown.value)
  return shown.value.map((item, index) => ({ item, key: keys[index] }))
})

function announce(key: 'taken' | 'moved' | 'cancelled', index: number): void {
  announcement.value = i18n.t(`nebula.sortablelist.${key}`, { n: formatNumber(index + 1), total: formatNumber(model.value.length) })
}

function commit(next: SortItem[], from: number, to: number): boolean {
  if (from === to) return false
  const { id } = next[to]
  model.value = next
  emit('reorder', { id, from, to })
  announce('moved', to)
  return true
}

function drop(key: string, to: number): void {
  const from = keysOf(model.value).indexOf(key)
  commit(moveItem(model.value, from, to), from, to)
}

let origin = 0
let moving = false

function reset(): void {
  taken.value = null
  preview.value = null
}

async function focusIn(index: number, selector: string): Promise<void> {
  await nextTick()
  rowElements()[index]?.querySelector<HTMLElement>(selector)?.focus()
}

function take(index: number): void {
  preview.value = model.value
  origin = index
  taken.value = index
  announce('taken', index)
}

function release(): void {
  const to = taken.value!
  const next = preview.value!
  reset()
  if (!commit(next, origin, to)) announce('moved', to)
  void focusIn(to, '.handle')
}

function abort(): void {
  reset()
  announce('cancelled', origin)
}

async function shift(delta: -1 | 1): Promise<void> {
  const from = taken.value!
  const to = clamp(from + delta, 0, preview.value!.length - 1)
  moving = true
  preview.value = moveItem(preview.value!, from, to)
  taken.value = to
  announce('moved', to)
  await focusIn(to, '.handle')
  moving = false
}

const ARROWS: Record<string, -1 | 1> = { ArrowUp: -1, ArrowDown: 1 }

function onHandleKeydown(event: KeyboardEvent, index: number): void {
  if (props.disabled) return
  const toggles = event.key === ' ' || event.key === 'Enter'
  const delta = taken.value === null ? undefined : ARROWS[event.key]
  if (event.key === 'Tab' && taken.value !== null) return abort()
  if (!toggles && !delta) return
  event.preventDefault()
  if (delta) void shift(delta)
  else if (taken.value === null) take(index)
  else release()
}

function onHandleBlur(): void {
  if (taken.value !== null && !moving) abort()
}

function grab(event: PointerEvent, key: string): void {
  if (props.disabled) return
  reset()
  start(event, key)
}

function step(index: number, delta: -1 | 1): void {
  reset()
  const to = clamp(index + delta, 0, model.value.length - 1)
  if (commit(moveItem(model.value, index, to), index, to)) void focusIn(to, delta < 0 ? '.up' : '.down')
}

function cancelTaken(): void {
  abort()
  void focusIn(origin, '.handle')
}

useLayer(
  computed(() => taken.value !== null),
  { restoreFocus: false, onEscape: cancelTaken },
)

function discard(): void {
  reset()
  cancel()
}

watch(() => props.modelValue, discard)

watch(
  () => props.disabled,
  (disabled) => {
    if (!disabled) return
    if (taken.value !== null) abort()
    cancel()
  },
)

let observer: ResizeObserver | undefined
let frame = 0

function measure(): void {
  const element = scroller.value
  if (element) overflows.value = element.scrollHeight > element.clientHeight
}

function scheduleMeasure(): void {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(measure)
}

watch(
  [scroller, () => props.maxHeight],
  ([element, maxHeight]) => {
    observer?.disconnect()
    overflows.value = false
    if (!element || !maxHeight) return
    observer = new ResizeObserver(scheduleMeasure)
    observer.observe(element)
    observer.observe(list.value!)
  },
  { flush: 'post' },
)

async function close(): Promise<void> {
  view.value = null
  await nextTick()
  root.value?.querySelector<HTMLElement>('.expand')?.focus()
}

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  observer?.disconnect()
})
</script>

<template>
  <div ref="root" class="n-sortable">
    <NebulaEmptyState v-if="!model.length" />
    <div v-else ref="scroller" class="scroll" :style="{ maxHeight }" :inert="view !== null || undefined">
      <ul ref="list" :aria-label="label">
        <li
          v-for="({ item, key }, index) in entries"
          :key="key"
          class="sort-row"
          :class="{ dragging: dragging === key }"
          :data-id="item.id"
          :data-taken="taken === index ? '' : undefined"
        >
          <NebulaListItem :title="item.label" :disabled="disabled">
            <template #avatar>
              <button
                class="handle"
                type="button"
                :aria-label="i18n.t('nebula.sortablelist.handle', { item: item.label })"
                :aria-describedby="helpId"
                :aria-pressed="taken === index"
                :disabled="disabled"
                @keydown="onHandleKeydown($event, index)"
                @blur="onHandleBlur"
                @pointerdown="grab($event, key)"
              >
                <NebulaIcon name="grip" :size="16" />
              </button>
            </template>
            <template #actions>
              <NebulaButton
                class="up"
                variant="bordered"
                size="sm"
                icon="up"
                :label="i18n.t('nebula.sortablelist.up', { item: item.label })"
                :disabled="disabled"
                :aria-disabled="index === 0 ? 'true' : undefined"
                @click="step(index, -1)"
              />
              <NebulaButton
                class="down"
                variant="bordered"
                size="sm"
                icon="arrowdown"
                :label="i18n.t('nebula.sortablelist.down', { item: item.label })"
                :disabled="disabled"
                :aria-disabled="index === shown.length - 1 ? 'true' : undefined"
                @click="step(index, 1)"
              />
            </template>
          </NebulaListItem>
        </li>
      </ul>
    </div>
    <NebulaButton v-if="overflows && size" class="expand" variant="bordered" size="sm" aria-haspopup="dialog" @click="view = size">{{
      i18n.t('nebula.sortablelist.expand')
    }}</NebulaButton>
    <p :id="helpId" class="sr-only">{{ i18n.t('nebula.sortablelist.help') }}</p>
    <p class="announcement" aria-live="assertive">{{ announcement }}</p>
    <ExpandedView :open="view !== null" :size="view ?? 'popup'" :title="label" @close="close">
      <NebulaSortableList v-model="model" :label="label" :disabled="disabled" @reorder="emit('reorder', $event)" />
    </ExpandedView>
  </div>
</template>

<style scoped>
.n-sortable {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  min-width: 0;
  color: var(--text);
}
.scroll {
  overflow-y: auto;
}
ul {
  margin: 0;
  padding: var(--sp-1);
  list-style: none;
}
.sort-row {
  border-radius: var(--r-sm);
  transition: box-shadow var(--dur);
}
.sort-row + .sort-row {
  border-top: 1px solid var(--divider);
}
.sort-row.dragging,
.sort-row[data-taken] {
  background: var(--primary-tint);
  box-shadow: var(--elev-1), var(--ring-primary);
}
.handle {
  display: inline-grid;
  place-items: center;
  min-width: var(--h-control-sm);
  min-height: var(--h-control-sm);
  border-radius: 50%;
  background: var(--surface);
  box-shadow: var(--elev-1), var(--ring-primary);
  color: var(--text);
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.handle:active,
.handle[aria-pressed='true'] {
  box-shadow: var(--inset), var(--ring-primary);
  cursor: grabbing;
}
.handle:disabled {
  opacity: var(--op-disabled);
  cursor: not-allowed;
}
.up[aria-disabled='true'],
.down[aria-disabled='true'] {
  opacity: var(--op-disabled);
  cursor: default;
}
.announcement {
  min-height: 1lh;
  margin: 0;
  color: var(--text-2);
  font-size: var(--fs-sm);
  font-variant-numeric: tabular-nums;
}
</style>
