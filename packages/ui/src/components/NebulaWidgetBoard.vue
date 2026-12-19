<script setup lang="ts">
import { computed, onScopeDispose, ref, useId, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaIcon from './NebulaIcon.vue'
import type { IconName } from '../icons/index'
import { cellDelta, columnCount, moveWidget, reorderWidget, resizeWidget, sameLayout, sanitizeLayout, stackOrder, type BoardWidget } from '../utils/gridLayout'
import { useI18n } from '../utils/i18n'
import { BP, useMedia } from '../utils/useMedia'

type Command = 'left' | 'right' | 'up' | 'down' | 'narrower' | 'wider' | 'shorter' | 'taller'
type Gesture = 'move' | 'resize'

const MOVES: Record<string, [number, number]> = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }
const SIZES: Record<string, [number, number]> = { narrower: [-1, 0], wider: [1, 0], shorter: [0, -1], taller: [0, 1] }
const ARROWS: Record<string, Command> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }
const SIZE_ARROWS: Record<string, Command> = { ArrowLeft: 'narrower', ArrowRight: 'wider', ArrowUp: 'shorter', ArrowDown: 'taller' }
const TOOLS: { command: Command; icon: IconName }[] = [
  { command: 'left', icon: 'left' },
  { command: 'right', icon: 'right' },
  { command: 'up', icon: 'up' },
  { command: 'down', icon: 'arrowdown' },
  { command: 'narrower', icon: 'leftall' },
  { command: 'wider', icon: 'rightall' },
  { command: 'shorter', icon: 'minus' },
  { command: 'taller', icon: 'plus' },
]
const STACK_TOOLS = TOOLS.filter((tool) => tool.command === 'up' || tool.command === 'down')

const props = withDefaults(defineProps<{ modelValue: BoardWidget[]; editing?: boolean; columns?: number; ariaLabel?: string }>(), { columns: 12 })
const emit = defineEmits<{
  'update:modelValue': [widgets: BoardWidget[]]
  'update:editing': [editing: boolean]
  commit: [widgets: BoardWidget[]]
  cancel: []
}>()

const i18n = useI18n()
const uid = useId()
const mobile = useMedia(BP.mobile)
const grid = ref<HTMLElement | null>(null)
const inner = ref(false)
const dragging = ref<string | null>(null)
const announcement = ref('')
const warned = new Set<string>()
let flip = false
let snapshot: BoardWidget[] | null = null
let stopGesture: (() => void) | undefined

const cols = computed(() => columnCount(props.columns))
const layout = computed(() =>
  sanitizeLayout(props.modelValue, cols.value, (id) => {
    if (warned.has(id)) return
    warned.add(id)
    console.warn(`NebulaWidgetBoard: el id "${id}" está repetido; solo se muestra el primer widget.`)
  }),
)
const isEditing = computed(() => props.editing ?? inner.value)
const rank = computed(() => new Map(stackOrder(layout.value).map((item, index) => [item.id, index + 1])))
const tools = computed(() => (mobile.value ? STACK_TOOLS : TOOLS))
const titleOf = (item: BoardWidget): string => (typeof item.title === 'string' && item.title.trim() ? item.title : item.id)
const titleId = (item: BoardWidget): string => `${uid}-t-${item.id}`
const hintId = `${uid}-hint`

function placement(item: BoardWidget): Record<string, string | number> {
  return { '--x': item.x, '--y': item.y, '--w': item.w, '--h': item.h, '--rank': rank.value.get(item.id) ?? 0 }
}

function announce(text: string): void {
  flip = !flip
  announcement.value = flip ? text : `${text}\u00a0`
}

watch(
  () => layout.value.length === 0,
  (empty) => {
    if (empty) announcement.value = ''
  },
)

watch(
  isEditing,
  (editing) => {
    snapshot = editing ? layout.value.map((item) => ({ ...item })) : null
  },
  { immediate: true, flush: 'sync' },
)

function setEditing(value: boolean): void {
  inner.value = value
  emit('update:editing', value)
}

function startEditing(): void {
  setEditing(true)
  announce(i18n.t('nebula.widgetboard.editing'))
}

function commit(): void {
  emit('commit', layout.value)
  setEditing(false)
  announce(i18n.t('nebula.widgetboard.saved'))
}

function cancel(): void {
  stopGesture?.()
  const original = snapshot
  if (original && !sameLayout(original, layout.value)) emit('update:modelValue', original)
  emit('cancel')
  setEditing(false)
  announce(i18n.t('nebula.widgetboard.canceled'))
}

function commandName(command: Command, title: string): string {
  return i18n.t(`nebula.widgetboard.${command}`, { title })
}

function apply(command: Command, id: string): void {
  const items = layout.value
  const item = items.find((entry) => entry.id === id)
  if (!item) return
  const title = titleOf(item)
  const stacked = mobile.value
  let next = items
  if (stacked) next = command === 'up' || command === 'down' ? reorderWidget(items, id, command === 'up' ? -1 : 1, cols.value) : items
  else if (command in MOVES) next = moveWidget(items, id, item.x + MOVES[command][0], item.y + MOVES[command][1], cols.value)
  else next = resizeWidget(items, id, item.w + SIZES[command][0], item.h + SIZES[command][1], cols.value)
  if (sameLayout(next, items)) return announce(i18n.t('nebula.widgetboard.limit', { title }))
  emit('update:modelValue', next)
  const placed = next.find((entry) => entry.id === id)!
  if (stacked)
    announce(i18n.t('nebula.widgetboard.reordered', { title, position: stackOrder(next).findIndex((entry) => entry.id === id) + 1, total: next.length }))
  else if (command in MOVES) announce(i18n.t('nebula.widgetboard.moved', { title, x: placed.x + 1, y: placed.y + 1 }))
  else announce(i18n.t('nebula.widgetboard.resized', { title, w: placed.w, h: placed.h }))
}

function onKeydown(event: KeyboardEvent): void {
  if (!isEditing.value) return
  if (event.key === 'Escape') {
    event.preventDefault()
    return cancel()
  }
  const target = event.target as HTMLElement
  const id = target.dataset.widget
  if (id === undefined || event.ctrlKey || event.metaKey || event.altKey) return
  if (event.key === 'Enter') {
    event.preventDefault()
    return commit()
  }
  const command = (event.shiftKey ? SIZE_ARROWS : ARROWS)[event.key]
  if (!command || (mobile.value && command !== 'up' && command !== 'down')) return
  event.preventDefault()
  apply(command, id)
}

function begin(event: PointerEvent, id: string, gesture: Gesture): void {
  const item = layout.value.find((entry) => entry.id === id)
  const widget = (event.currentTarget as HTMLElement).closest<HTMLElement>('[data-widget]')
  if (!isEditing.value || mobile.value || event.button !== 0 || !item || !widget || !grid.value) return
  event.preventDefault()
  stopGesture?.()
  const origin = layout.value
  const cellW = grid.value.getBoundingClientRect().width / cols.value
  const cellH = widget.getBoundingClientRect().height / item.h
  const from = { x: event.clientX, y: event.clientY }
  const target = (next: PointerEvent): BoardWidget[] => {
    const dx = cellDelta(next.clientX - from.x, cellW)
    const dy = cellDelta(next.clientY - from.y, cellH)
    return gesture === 'move' ? moveWidget(origin, id, item.x + dx, item.y + dy, cols.value) : resizeWidget(origin, id, item.w + dx, item.h + dy, cols.value)
  }
  const move = (next: PointerEvent): void => {
    const layoutNow = target(next)
    if (!sameLayout(layoutNow, layout.value)) emit('update:modelValue', layoutNow)
  }
  const up = (): void => {
    stopGesture?.()
    announceResult(id)
  }
  const abort = (): void => {
    stopGesture?.()
    if (!sameLayout(origin, layout.value)) emit('update:modelValue', origin)
  }
  stopGesture = () => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    window.removeEventListener('pointercancel', abort)
    dragging.value = null
    stopGesture = undefined
  }
  dragging.value = id
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', abort)
}

function announceResult(id: string): void {
  const item = layout.value.find((entry) => entry.id === id)
  if (item) announce(i18n.t('nebula.widgetboard.moved', { title: titleOf(item), x: item.x + 1, y: item.y + 1 }))
}

onScopeDispose(() => stopGesture?.())
</script>

<template>
  <section class="board" :class="{ editing: isEditing, stacked: mobile }" :aria-label="ariaLabel || i18n.t('nebula.widgetboard.label')" @keydown="onKeydown">
    <div class="bar">
      <NebulaButton v-if="!isEditing" icon="edit" variant="bordered" size="sm" @click="startEditing">{{ i18n.t('nebula.widgetboard.edit') }}</NebulaButton>
      <template v-else>
        <NebulaButton icon="check" size="sm" @click="commit">{{ i18n.t('nebula.widgetboard.save') }}</NebulaButton>
        <NebulaButton icon="close" variant="bordered" size="sm" @click="cancel">{{ i18n.t('nebula.widgetboard.cancel') }}</NebulaButton>
        <p :id="hintId" class="hint">{{ i18n.t(mobile ? 'nebula.widgetboard.hintStack' : 'nebula.widgetboard.hint') }}</p>
      </template>
    </div>
    <p v-if="!layout.length" class="empty">{{ i18n.t('nebula.widgetboard.empty') }}</p>
    <div v-else ref="grid" class="grid" :style="{ '--cols': cols }">
      <article
        v-for="item in layout"
        :key="item.id"
        class="widget"
        :class="{ dragging: dragging === item.id }"
        :style="placement(item)"
        :data-widget="item.id"
        :role="isEditing ? 'group' : undefined"
        :tabindex="isEditing ? 0 : undefined"
        :aria-labelledby="titleId(item)"
        :aria-describedby="isEditing ? hintId : undefined"
      >
        <header class="head">
          <span v-if="isEditing && !mobile" class="grip" aria-hidden="true" @pointerdown="begin($event, item.id, 'move')"
            ><NebulaIcon name="grip" :size="18"
          /></span>
          <span :id="titleId(item)" class="title">{{ titleOf(item) }}</span>
        </header>
        <div class="body"><slot :name="`widget-${item.id}`" :widget="item" /></div>
        <div v-if="isEditing" class="tools" role="group" :aria-label="i18n.t('nebula.widgetboard.tools', { title: titleOf(item) })">
          <NebulaButton
            v-for="tool in tools"
            :key="tool.command"
            :icon="tool.icon"
            variant="bordered"
            size="sm"
            :label="commandName(tool.command, titleOf(item))"
            @click="apply(tool.command, item.id)"
          />
        </div>
        <span v-if="isEditing && !mobile" class="resize" aria-hidden="true" @pointerdown="begin($event, item.id, 'resize')"
          ><NebulaIcon name="maximize" :size="14"
        /></span>
      </article>
    </div>
    <div class="sr-only" role="status" aria-live="polite">{{ announcement }}</div>
  </section>
</template>

<style scoped>
.board {
  --bw-row: calc(var(--h-row) * 2);
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  min-width: 0;
}
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-3);
}
.hint {
  flex: 1 1 14rem;
  min-width: 0;
  margin: 0;
  color: var(--text-2);
  font-size: var(--fs-sm);
  overflow-wrap: anywhere;
}
.empty {
  margin: 0;
  color: var(--text-2);
}
.grid {
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  grid-auto-rows: minmax(var(--bw-row), auto);
  gap: var(--sp-4);
}
.widget {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
  padding: var(--sp-5);
  grid-column: calc(var(--x) + 1) / span var(--w);
  grid-row: calc(var(--y) + 1) / span var(--h);
  border-radius: var(--r-card);
  background: var(--card);
  box-shadow: var(--card-shadow);
  overflow-wrap: anywhere;
}
.stacked .grid {
  grid-template-columns: minmax(0, 1fr);
}
.stacked .widget {
  grid-column: 1;
  grid-row: auto;
  order: var(--rank);
}
.editing .widget {
  box-shadow: var(--card-shadow), var(--ring-primary);
}
.widget.dragging {
  z-index: var(--z-sticky);
  box-shadow: var(--float-shadow), var(--ring-primary);
}
.head {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  min-width: 0;
}
.title {
  min-width: 0;
  font-family: var(--font-display);
  font-size: var(--fs-lg);
  font-weight: var(--fw-medium);
}
.grip,
.resize {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--tap);
  min-height: var(--tap);
  color: var(--text-2);
  touch-action: none;
}
.grip {
  cursor: grab;
}
.dragging .grip {
  cursor: grabbing;
}
.resize {
  position: absolute;
  right: 0;
  bottom: 0;
  cursor: nwse-resize;
}
.body {
  flex: 1;
  min-width: 0;
  min-height: 0;
}
.tools {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
  padding-right: var(--tap);
}
</style>
