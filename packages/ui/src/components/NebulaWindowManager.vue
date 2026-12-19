<script setup lang="ts">
import { computed, nextTick, onScopeDispose, ref, shallowRef, useId, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaIcon from './NebulaIcon.vue'
import NebulaDropdown from './NebulaDropdown.vue'
import { useI18n } from '../utils/i18n'
import { useLayer } from '../utils/layers'
import { clamp, finiteOrUndefined } from '../utils/number'
import { useDrag, type Bounds, type Point } from '../utils/useDrag'
import { useFocusTrap } from '../utils/useFocusTrap'
import { BP, useMedia } from '../utils/useMedia'
import { windowMenuItems, type WindowExtent, type WindowPlace } from '../utils/windowMenu'

export interface WindowSpec {
  id: string
  title: string
  x?: number
  y?: number
  w?: number
  h?: number
}

type PlacedWindow = WindowSpec & { x: number; y: number; w: number; h: number }

const STEP = 8
const CASCADE = 32
const DEFAULT_W = 360
const DEFAULT_H = 240
const EXTENTS: Record<WindowExtent, { w: number; h: number }> = {
  sm: { w: DEFAULT_W, h: DEFAULT_H },
  md: { w: DEFAULT_W * 1.5, h: DEFAULT_H * 1.5 },
  lg: { w: DEFAULT_W * 2, h: DEFAULT_H * 2 },
}
const SMALL_CONTAINER = 480
const ARROWS: Record<string, Point> = { ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 } }

const props = withDefaults(defineProps<{ windows: WindowSpec[]; minWidth?: number; minHeight?: number }>(), { minWidth: 240, minHeight: 160 })
const emit = defineEmits<{ 'update:windows': [windows: WindowSpec[]]; focus: [id: string]; close: [id: string] }>()

const i18n = useI18n()
const mobile = useMedia(BP.mobile)
const uid = useId()
const host = ref<HTMLElement | null>(null)
const bounds = ref<Bounds>({ w: 0, h: 0 })
const list = ref<PlacedWindow[]>([])
const order = ref<string[]>([])
let outside: HTMLElement | null = null

const placed = (win: WindowSpec, index: number): PlacedWindow => ({
  ...win,
  x: finiteOrUndefined(win.x) ?? index * CASCADE,
  y: finiteOrUndefined(win.y) ?? index * CASCADE,
  w: finiteOrUndefined(win.w) ?? DEFAULT_W,
  h: finiteOrUndefined(win.h) ?? DEFAULT_H,
})

function unique(windows: WindowSpec[]): WindowSpec[] {
  const seen = new Set<string>()
  return windows.filter((win) => {
    if (!seen.has(win.id)) return !!seen.add(win.id)
    console.warn(`NebulaWindowManager: el id "${win.id}" está repetido; solo se muestra la primera ventana.`)
    return false
  })
}

watch(
  () => props.windows,
  (windows) => (list.value = unique(windows).map(placed)),
  { immediate: true, deep: true },
)

watch(
  () => list.value.map((win) => win.id),
  (ids) => (order.value = [...order.value.filter((id) => ids.includes(id)), ...ids.filter((id) => !order.value.includes(id))]),
  { immediate: true, flush: 'sync' },
)

const activeId = computed<string | null>(() => order.value[order.value.length - 1] ?? null)
const find = (id: string | null) => list.value.find((win) => win.id === id)

const fitted = (size: number, min: number, limit: number): number => (limit ? Math.min(Math.max(size, min), limit) : Math.max(size, min))
const within = (value: number, size: number, limit: number): number => clamp(value, 0, limit ? Math.max(0, limit - size) : undefined)

function shown(win: PlacedWindow): PlacedWindow {
  const w = fitted(win.w, props.minWidth, bounds.value.w)
  const h = fitted(win.h, props.minHeight, bounds.value.h)
  return { ...win, w, h, x: within(win.x, w, bounds.value.w), y: within(win.y, h, bounds.value.h) }
}

const mode = computed<'full' | 'popup' | null>(() => {
  const win = find(activeId.value)
  const { w, h } = bounds.value
  if (!win || !w) return null
  if (mobile.value) return win.w > w || win.h > h ? 'full' : null
  return w < SMALL_CONTAINER ? 'popup' : null
})
const overlayId = computed(() => (mode.value ? activeId.value : null))

const cover = useLayer(
  computed(() => overlayId.value !== null),
  { onEscape: () => void close(activeId.value!), restoreFocus: false },
)

const domId = (id: string): string => `${uid}-${id}`
const elementOf = (id: string): HTMLElement | null => document.getElementById(domId(id))

const overlayElement = shallowRef<HTMLElement | null>(null)
useFocusTrap(
  overlayElement,
  computed(() => overlayElement.value !== null),
  cover.isTop,
)
watch(overlayId, async (id) => {
  const held = document.activeElement as HTMLElement | null
  await nextTick()
  overlayElement.value = id === null ? null : elementOf(id)
  if (id === null && held?.isConnected && document.activeElement === document.body) held.focus()
})

function publish(): void {
  emit('update:windows', list.value)
}

function patch(id: string, changes: Partial<PlacedWindow>): void {
  if (!find(id)) return
  list.value = list.value.map((win) => (win.id === id ? { ...win, ...changes } : win))
  publish()
}

function activate(id: string): void {
  if (activeId.value === id || !find(id)) return
  order.value = [...order.value.filter((other) => other !== id), id]
  emit('focus', id)
}

function enter(id: string, event: FocusEvent): void {
  const from = event.relatedTarget as HTMLElement | null
  if (from && !from.closest(`[data-window-of="${uid}"]`)) outside = from
  activate(id)
}

async function close(id: string): Promise<void> {
  const held = elementOf(id)?.contains(document.activeElement)
  list.value = list.value.filter((win) => win.id !== id)
  emit('close', id)
  publish()
  if (!held) return
  const next = activeId.value
  if (next !== null) emit('focus', next)
  await nextTick()
  const target = next === null ? outside : elementOf(next)
  target?.focus()
}

const grabbed = ref('')

function box(): PlacedWindow | undefined {
  const win = find(grabbed.value)
  return win && shown(win)
}

const position = computed<Point>({
  get: () => ({ x: box()?.x ?? 0, y: box()?.y ?? 0 }),
  set: (point) => patch(grabbed.value, point),
})
const size = computed<Point>({
  get: () => ({ x: box()?.w ?? 0, y: box()?.h ?? 0 }),
  set: (point) => patch(grabbed.value, { w: point.x, h: point.y }),
})

const { start: startMove } = useDrag(ref(null), position, bounds, () => ({
  x: [0, Math.max(0, bounds.value.w - box()!.w)],
  y: [0, Math.max(0, bounds.value.h - box()!.h)],
}))
const { start: startResize } = useDrag(ref(null), size, bounds, () => ({
  x: [props.minWidth, bounds.value.w - box()!.x],
  y: [props.minHeight, bounds.value.h - box()!.y],
}))

function grab(id: string, event: PointerEvent, start: (event: PointerEvent) => void): void {
  if (overlayId.value === id) return
  grabbed.value = id
  start(event)
}

function nudge(id: string, event: KeyboardEvent): void {
  const arrow = ARROWS[event.key]
  if (!arrow || overlayId.value === id) return
  event.preventDefault()
  const current = shown(find(id)!)
  patch(id, {
    x: within(current.x + arrow.x * STEP, current.w, bounds.value.w),
    y: within(current.y + arrow.y * STEP, current.h, bounds.value.h),
  })
}

function stretch(id: string, event: KeyboardEvent): void {
  const arrow = ARROWS[event.key]
  if (!arrow || !event.shiftKey) return
  event.preventDefault()
  const current = shown(find(id)!)
  patch(id, {
    w: clamp(current.w + arrow.x * STEP, props.minWidth, bounds.value.w - current.x),
    h: clamp(current.h + arrow.y * STEP, props.minHeight, bounds.value.h - current.y),
  })
}

function place(id: string, where: WindowPlace): void {
  const current = find(id) && shown(find(id)!)
  if (!current) return
  const room = Math.max(0, bounds.value.w - current.w)
  patch(id, { x: where === 'left' ? 0 : where === 'right' ? room : room / 2 })
}

function extent(id: string, size: WindowExtent): void {
  const current = find(id) && shown(find(id)!)
  if (!current) return
  const { w, h } = EXTENTS[size]
  patch(id, { w: fitted(w, props.minWidth, bounds.value.w), h: fitted(h, props.minHeight, bounds.value.h) })
}

const menuOf = (id: string) =>
  windowMenuItems(
    i18n,
    (where) => place(id, where),
    (size) => extent(id, size),
  )

function styleOf(win: PlacedWindow) {
  if (overlayId.value === win.id) return { zIndex: cover.zIndex(1) }
  const { x, y, w, h } = shown(win)
  return { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, zIndex: order.value.indexOf(win.id) }
}

const observer = new ResizeObserver(() => measure())

function measure(): void {
  if (host.value) bounds.value = { w: host.value.clientWidth, h: host.value.clientHeight }
}

watch(
  host,
  (element) => {
    if (!element) return
    observer.observe(element)
    measure()
  },
  { flush: 'post' },
)
onScopeDispose(() => observer.disconnect())
</script>

<template>
  <div ref="host" class="winman">
    <Teleport v-for="win in list" :key="win.id" to="body" :disabled="win.id !== overlayId">
      <div v-if="win.id === overlayId && mode === 'popup'" class="scrim winman-scrim" data-modal-layer :style="{ zIndex: cover.zIndex(0) }" />
      <Transition name="pop" appear>
        <div
          :id="domId(win.id)"
          class="glass win"
          :class="win.id === overlayId ? mode : undefined"
          role="dialog"
          tabindex="-1"
          :aria-labelledby="`${domId(win.id)}-title`"
          :aria-current="win.id === activeId ? 'true' : undefined"
          :aria-modal="win.id === overlayId ? 'true' : undefined"
          :data-window-of="uid"
          :data-modal-layer="win.id === overlayId ? '' : undefined"
          :style="styleOf(win)"
          @pointerdown.capture="activate(win.id)"
          @focusin="enter(win.id, $event)"
        >
          <header class="win-bar" :class="{ grab: win.id !== overlayId }" @pointerdown="grab(win.id, $event, startMove)">
            <span
              class="win-move"
              :role="win.id === overlayId ? undefined : 'button'"
              :tabindex="win.id === overlayId ? undefined : 0"
              :aria-label="win.id === overlayId ? undefined : i18n.t('nebula.windowmanager.move', { title: win.title })"
              @keydown="nudge(win.id, $event)"
            >
              <span :id="`${domId(win.id)}-title`" class="win-title">
                <slot :name="`title-${win.id}`" :window="win">{{ win.title }}</slot>
              </span>
            </span>
            <NebulaDropdown
              v-if="win.id !== overlayId"
              class="win-menu"
              icon="more"
              align="right"
              :items="menuOf(win.id)"
              :title="i18n.t('nebula.window.menu', { title: win.title })"
            />
            <NebulaButton
              class="win-close"
              icon="close"
              variant="bordered"
              size="sm"
              :label="i18n.t('nebula.windowmanager.close', { title: win.title })"
              @click="close(win.id)"
            />
          </header>
          <div class="win-body" tabindex="0"><slot :name="`window-${win.id}`" :window="win" /></div>
          <span
            v-if="win.id !== overlayId"
            class="win-resize"
            role="button"
            tabindex="0"
            :aria-label="i18n.t('nebula.windowmanager.resize', { title: win.title })"
            @pointerdown="grab(win.id, $event, startResize)"
            @keydown="stretch(win.id, $event)"
          >
            <NebulaIcon name="grip" :size="16" />
          </span>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped src="../styles/scrim.css"></style>

<style scoped>
.winman {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 100%;
  min-height: var(--window-min-h);
}
.win {
  position: absolute;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--r-md);
  background: var(--glass-bg-strong);
  color: var(--text);
}
.win[aria-current] {
  box-shadow: var(--modal-shadow), var(--glass-edge), var(--ring-primary);
}
.win-bar {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-4) var(--sp-4) var(--sp-2);
  user-select: none;
}
.win-bar.grab {
  cursor: grab;
  touch-action: none;
}
.win-bar.grab:active {
  cursor: grabbing;
}
.win-move {
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 0;
  min-height: var(--h-control-sm);
  padding: 0 var(--sp-2);
  border-radius: var(--r-sm);
  font-weight: var(--fw-strong);
}
.win-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.win-menu,
.win-close {
  flex: none;
}
.win-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  overflow-wrap: anywhere;
  padding: var(--sp-2) var(--sp-5) var(--sp-6);
}
.win-body:focus-visible,
.win-resize:focus-visible {
  outline-offset: calc(var(--focus-w) * -1);
}
.win-resize {
  position: absolute;
  right: var(--sp-2);
  bottom: var(--sp-2);
  display: grid;
  place-items: center;
  width: var(--tap);
  height: var(--tap);
  border-radius: var(--r-sm);
  color: var(--text-2);
  cursor: nwse-resize;
  touch-action: none;
}
.win.popup {
  position: fixed;
  top: 50%;
  left: 50%;
  width: min(var(--window-w-sm), 100vw - var(--sp-6));
  max-height: calc(100vh - var(--sp-6));
  translate: -50% -50%;
}
.win.full {
  position: fixed;
  inset: 0;
  border-radius: 0;
  outline-offset: calc(var(--focus-w) * -1);
}
</style>
