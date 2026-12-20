<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaSegmented from './NebulaSegmented.vue'
import NebulaSelect from './NebulaSelect.vue'
import NebulaSkeleton from './NebulaSkeleton.vue'
import NebulaAlert from './NebulaAlert.vue'
import { useI18n } from '../utils/i18n'
import { toIso } from '../utils/date/iso'
import { formatDate, formatNumber } from '../utils/region'
import { ganttLoader } from '../utils/lazy/gantt'
import { barKey, barWrappers, decorateBars, rove } from '../utils/ganttDom'
import { beginLink, type LinkSession } from '../utils/ganttLink'
import { buildModel, linkCandidates, linkProblem, shiftDates, toEngineTasks, type GanttItem } from '../utils/ganttModel'
import { engineName, engineViewModes, readMetrics, type GanttMetrics } from '../utils/ganttView'
import {
  GANTT_VIEW_MODES,
  type EngineOptions,
  type EngineTask,
  type GanttDependencyChange,
  type GanttEngine,
  type GanttEngineConstructor,
  type GanttErrorReason,
  type GanttTask,
  type GanttTaskChange,
  type GanttViewMode,
} from '../utils/ganttTypes'

const NAVIGATION = new Set(['ArrowUp', 'ArrowDown', 'Home', 'End'])
const MOVES: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 }
const ACTIONS = [
  { id: 'moveEarlier', icon: 'left', start: -1, end: -1 },
  { id: 'moveLater', icon: 'right', start: 1, end: 1 },
  { id: 'startEarlier', icon: 'left', start: -1, end: 0 },
  { id: 'startLater', icon: 'right', start: 1, end: 0 },
  { id: 'endEarlier', icon: 'left', start: 0, end: -1 },
  { id: 'endLater', icon: 'right', start: 0, end: 1 },
] as const

const props = withDefaults(defineProps<{ tasks: GanttTask[]; viewMode?: GanttViewMode; readonly?: boolean; region?: string; label?: string }>(), {
  viewMode: 'week',
})
const emit = defineEmits<{
  'update:viewMode': [mode: GanttViewMode]
  'task-change': [change: GanttTaskChange]
  'task-select': [id: string]
  'dependency-add': [change: GanttDependencyChange]
  'dependency-remove': [change: GanttDependencyChange]
  error: [reason: GanttErrorReason]
}>()

const i18n = useI18n()
const host = ref<HTMLElement | null>(null)
const status = ref<'loading' | 'ready' | 'error'>('loading')
const selected = ref<string | null>(null)
const announcement = ref('')
const pending = ref('')
const modeState = ref(props.viewMode)

let engine: GanttEngine | undefined
let Engine: GanttEngineConstructor | undefined
let alive = true
let active: string | null = null
let metrics: GanttMetrics
let session: LinkSession | undefined
let observer: MutationObserver | undefined
const drag = { on: false, cancelled: false, changes: new Map<string, { start: string; end: string }>() }

const mode = computed<GanttViewMode>(() => (GANTT_VIEW_MODES.includes(modeState.value) ? modeState.value : 'week'))
const model = computed(() => buildModel(props.tasks))
const items = computed(() => model.value.items)
const byKey = computed(() => new Map(items.value.map((item) => [item.key, item])))
const byId = computed(() => new Map(items.value.map((item) => [item.id, item])))
const current = computed(() => (selected.value ? (byId.value.get(selected.value) ?? null) : null))
const heading = computed(() => props.label || i18n.t('nebula.ganttchart.label'))
const viewOptions = computed(() =>
  GANTT_VIEW_MODES.map((value) => {
    const text = i18n.t(`nebula.ganttchart.view${value[0].toUpperCase()}${value.slice(1)}`)
    return { value, label: text, textLabel: text }
  }),
)
const dependencies = computed(() => (current.value?.dependsOn ?? []).map((id) => byId.value.get(id)).filter((item): item is GanttItem => item !== undefined))
const candidates = computed(() =>
  current.value ? linkCandidates(items.value, current.value.id).map((item) => ({ value: item.id, label: item.name || item.id })) : [],
)

const dateText = (iso: string) => formatDate(iso, { day: 'numeric', month: 'short', year: 'numeric' }, { region: props.region })
const percentText = (value: number) => formatNumber(value / 100, { style: 'percent' }, { region: props.region })

function describe(item: GanttItem): string {
  const base = i18n.t('nebula.ganttchart.bar', { name: item.name, start: dateText(item.start), end: dateText(item.end), progress: percentText(item.progress) })
  const names = item.dependsOn.map((id) => byId.value.get(id)?.name ?? id).join(', ')
  return names ? `${base}, ${i18n.t('nebula.ganttchart.dependsOn', { list: names })}` : base
}

function decorate(restore: string | null = null): void {
  if (!engine) return
  const container = engine.$container
  active = decorateBars(container, {
    items: byKey.value,
    label: describe,
    active,
    selected: current.value?.key ?? null,
    readonly: props.readonly,
    handleRadius: metrics.weekWidth / 2,
  })
  if (restore)
    barWrappers(container)
      .find((wrapper) => wrapper.dataset.id === restore)
      ?.focus()
}

function paint(action: () => void): void {
  if (!engine || !host.value) return
  const focused = host.value.contains(document.activeElement) ? barKey(document.activeElement) : null
  action()
  decorate(focused)
}

function engineOptions(): Partial<EngineOptions> {
  return {
    popup: false,
    today_button: false,
    view_mode_select: false,
    infinite_padding: false,
    readonly_progress: true,
    move_dependencies: false,
    holidays: {},
    scroll_to: 'start',
    language: i18n.locale,
    readonly: props.readonly,
    view_modes: engineViewModes(mode.value, props.region, metrics),
    view_mode: engineName(mode.value),
    bar_height: metrics.barHeight,
    padding: metrics.rowGap,
    upper_header_height: metrics.upperHeader,
    lower_header_height: metrics.lowerHeader,
    on_date_change: onDateChange,
    on_click: onClick,
  }
}

function onDateChange(task: EngineTask, start: Date, end: Date): void {
  if (drag.on) drag.changes.set(task.id, { start: toIso(start), end: toIso(end) })
}

function onClick(task: EngineTask): void {
  const item = byKey.value.get(task.id)
  if (item) choose(item)
}

function announce(change: GanttTaskChange): void {
  const name = byId.value.get(change.id)?.name ?? change.id
  announcement.value = i18n.t('nebula.ganttchart.moved', { name, start: dateText(change.start), end: dateText(change.end) })
}

function choose(item: GanttItem): void {
  selected.value = item.id
  emit('task-select', item.id)
}

function propose(item: GanttItem, startDays: number, endDays: number): void {
  const change = props.readonly ? null : shiftDates(item, startDays, endDays)
  if (!change) return
  emit('task-change', change)
  announce(change)
}

function finishDrag(): void {
  const { cancelled, changes } = drag
  const flushed = [...changes]
  drag.on = false
  drag.cancelled = false
  drag.changes.clear()
  if (cancelled) {
    paint(() => engine?.refresh(toEngineTasks(items.value)))
    return
  }
  if (flushed.length === 0) return
  for (const [key, dates] of flushed) {
    const item = byKey.value.get(key)
    if (item && (item.start !== dates.start || item.end !== dates.end)) {
      emit('task-change', { id: item.id, ...dates })
      announce({ id: item.id, ...dates })
    }
  }
  void nextTick(repaint)
}

function onMouseDown(event: MouseEvent): void {
  if (props.readonly || !barKey(event.target)) return
  drag.on = true
  drag.cancelled = false
  drag.changes.clear()
  window.addEventListener('mouseup', finishDrag, { once: true })
}

function requestLink(id: string, dependsOn: string): void {
  const problem = linkProblem(items.value, id, dependsOn)
  if (problem) {
    emit('error', problem)
    return
  }
  emit('dependency-add', { id, dependsOn })
  announcement.value = i18n.t('nebula.ganttchart.dependencyAdded', {
    name: byId.value.get(id)?.name ?? id,
    other: byId.value.get(dependsOn)?.name ?? dependsOn,
  })
}

function dropLink(sourceKey: string, targetKey: string | null): void {
  session = undefined
  const source = byKey.value.get(sourceKey)
  const target = targetKey ? byKey.value.get(targetKey) : undefined
  if (source && target) requestLink(target.id, source.id)
  else announcement.value = i18n.t('nebula.ganttchart.dependencyCancelled')
}

function onPointerDown(event: PointerEvent): void {
  const target = event.target
  if (props.readonly || !engine || !(target instanceof Element) || !target.classList.contains('link-handle')) return
  event.preventDefault()
  session?.cancel()
  session = beginLink(engine.$svg, target, event, dropLink) ?? undefined
}

function removeDependency(item: GanttItem, other: GanttItem): void {
  emit('dependency-remove', { id: item.id, dependsOn: other.id })
  announcement.value = i18n.t('nebula.ganttchart.dependencyRemoved', { name: item.name, other: other.name })
}

function addPending(): void {
  if (current.value && pending.value) requestLink(current.value.id, pending.value)
  pending.value = ''
}

function cancelAction(event: KeyboardEvent): void {
  if (drag.on) drag.cancelled = true
  else if (session) {
    session.cancel()
    session = undefined
    announcement.value = i18n.t('nebula.ganttchart.dependencyCancelled')
  } else return
  event.preventDefault()
}

function navigate(key: string, from: string): void {
  const wrappers = barWrappers(engine!.$container)
  const index = wrappers.findIndex((wrapper) => wrapper.dataset.id === from)
  const target = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: wrappers.length - 1 }[key] as number
  const next = wrappers[Math.min(Math.max(target, 0), wrappers.length - 1)]
  active = next.dataset.id as string
  rove(engine!.$container, active)
  next.focus()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') return cancelAction(event)
  const key = barKey(event.target)
  const item = key ? byKey.value.get(key) : undefined
  if (!item || !engine || event.ctrlKey || event.metaKey) return
  if (NAVIGATION.has(event.key)) navigate(event.key, item.key)
  else if (event.key === 'Enter' || event.key === ' ') choose(item)
  else if (Object.hasOwn(MOVES, event.key) && !props.readonly) propose(item, event.altKey ? 0 : MOVES[event.key], MOVES[event.key])
  else return
  event.preventDefault()
}

function onFocusIn(event: FocusEvent): void {
  const key = barKey(event.target)
  if (!key || !engine) return
  active = key
  rove(engine.$container, key)
}

function setMode(value: GanttViewMode): void {
  if (value === modeState.value) return
  modeState.value = value
  emit('update:viewMode', value)
}

function repaint(): void {
  paint(() => engine?.refresh(toEngineTasks(items.value)))
}

function build(): void {
  if (!Engine || !host.value || items.value.length === 0) return
  metrics = readMetrics(host.value)
  engine = new Engine(host.value, toEngineTasks(items.value), engineOptions())
  decorate()
}

function discard(): void {
  host.value?.replaceChildren()
  engine = undefined
  active = null
}

function reconfigure(): void {
  paint(() => engine?.update_options(engineOptions()))
}

async function start(): Promise<void> {
  try {
    const loaded = await ganttLoader.load()
    if (!alive || !host.value) return
    Engine = loaded
    build()
    status.value = 'ready'
  } catch {
    if (!alive) return
    status.value = 'error'
    emit('error', 'load-failed')
  }
}

watch(
  model,
  (next) => {
    for (const reason of next.errors) emit('error', reason)
    if (selected.value && !byId.value.has(selected.value)) selected.value = null
    if (items.value.length === 0) discard()
    else if (!engine) build()
    else repaint()
  },
  { immediate: true },
)
watch(
  () => props.viewMode,
  (value) => (modeState.value = value),
)
watch(mode, (value) => paint(() => engine?.change_view_mode(engineName(value))))
watch(() => [props.readonly, props.region, i18n.locale], reconfigure)
watch(selected, () => decorate())

onMounted(() => {
  void start()
  observer = new MutationObserver(() => {
    if (!host.value || !engine) return
    metrics = readMetrics(host.value)
    reconfigure()
  })
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-density'] })
})
onBeforeUnmount(() => {
  alive = false
  session?.cancel()
  window.removeEventListener('mouseup', finishDrag)
  observer?.disconnect()
  host.value?.replaceChildren()
  engine = undefined
})
</script>

<template>
  <section class="gantt" :data-state="status" role="region" :aria-label="heading">
    <div class="toolbar">
      <NebulaSegmented :model-value="mode" :options="viewOptions" :label="i18n.t('nebula.ganttchart.view')" @update:model-value="setMode" />
    </div>
    <div v-if="status === 'loading'" class="state" role="status" :aria-label="i18n.t('nebula.ganttchart.loading')">
      <NebulaSkeleton h="2rem" />
      <NebulaSkeleton h="2rem" />
      <NebulaSkeleton h="2rem" />
    </div>
    <NebulaAlert v-else-if="status === 'error'" tone="error">{{ i18n.t('nebula.ganttchart.loadError') }}</NebulaAlert>
    <p v-else-if="items.length === 0" class="empty" role="status">{{ i18n.t('nebula.ganttchart.empty') }}</p>
    <div ref="host" class="board" @keydown="onKeydown" @focusin="onFocusIn" @mousedown="onMouseDown" @pointerdown="onPointerDown"></div>
    <div v-if="current && !readonly" class="panel" role="group" :aria-label="i18n.t('nebula.ganttchart.edit', { name: current.name })">
      <p class="summary n-num">
        <strong>{{ current.name }}</strong>
        <span>{{ dateText(current.start) }} – {{ dateText(current.end) }} · {{ percentText(current.progress) }}</span>
      </p>
      <div class="actions">
        <NebulaButton
          v-for="action in ACTIONS"
          :key="action.id"
          size="sm"
          variant="bordered"
          :icon="action.icon"
          @click="propose(current, action.start, action.end)"
          >{{ i18n.t(`nebula.ganttchart.${action.id}`) }}</NebulaButton
        >
      </div>
      <ul v-if="dependencies.length > 0" class="deps" :aria-label="i18n.t('nebula.ganttchart.dependencies')">
        <li v-for="dependency in dependencies" :key="dependency.id">
          <span class="dep-name">{{ dependency.name || dependency.id }}</span>
          <NebulaButton
            size="sm"
            variant="bordered"
            icon="minus"
            :label="i18n.t('nebula.ganttchart.removeDependency', { name: dependency.name || dependency.id })"
            @click="removeDependency(current, dependency)"
          />
        </li>
      </ul>
      <p v-else class="muted">{{ i18n.t('nebula.ganttchart.noDependencies') }}</p>
      <p v-if="candidates.length === 0" class="muted">{{ i18n.t('nebula.ganttchart.noCandidates') }}</p>
      <div v-else class="add">
        <NebulaSelect v-model="pending" :options="candidates" :label="i18n.t('nebula.ganttchart.dependencyPicker')" />
        <NebulaButton size="sm" icon="plus" :disabled="!pending" @click="addPending">{{ i18n.t('nebula.ganttchart.addDependency') }}</NebulaButton>
      </div>
    </div>
    <div class="sr-only" aria-live="polite">{{ announcement }}</div>
  </section>
</template>

<style scoped>
.gantt {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
}
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-3);
}
.state {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}
.empty,
.muted {
  margin: 0;
  color: var(--text-2);
  font-size: var(--fs-sm);
}
.board {
  min-width: 0;
  border-radius: var(--r-sm);
  background: var(--card);
  box-shadow: var(--card-shadow);
}
.board:empty {
  display: none;
}
.board :deep(.gantt-container) {
  position: relative;
  overflow: auto;
  max-height: 70vh;
  width: 100%;
  border-radius: var(--r-sm);
  isolation: isolate;
  color: var(--text);
  font-family: var(--font-ui);
  font-size: var(--fs-xs);
  line-height: var(--lh-ui);
}
.board :deep(.gantt-container:focus-visible) {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: calc(var(--focus-w) * -1);
}
.board :deep(.grid-header) {
  position: sticky;
  top: 0;
  left: 0;
  z-index: calc(var(--z-sticky) + 2);
  height: calc(var(--gv-lower-header-height) + var(--gv-upper-header-height) + var(--gantt-header-gap));
  border-bottom: var(--shell-line) solid var(--divider);
  background: var(--card);
}
.board :deep(.upper-header) {
  height: var(--gv-upper-header-height);
}
.board :deep(.lower-header) {
  height: var(--gv-lower-header-height);
}
.board :deep(.side-header),
.board :deep(.hide) {
  display: none;
}
.board :deep(.lower-text) {
  position: absolute;
  width: calc(var(--gv-column-width) * 0.8);
  height: calc(var(--gv-lower-header-height) * 0.8);
  margin: 0 calc(var(--gv-column-width) * 0.1);
  align-content: center;
  text-align: center;
  color: var(--text-2);
  font-variant-numeric: tabular-nums;
}
.board :deep(.upper-text) {
  position: absolute;
  width: fit-content;
  height: calc(var(--gv-lower-header-height) * 0.66);
  color: var(--text);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  white-space: nowrap;
}
.board :deep(.current-upper) {
  position: sticky;
  left: 0 !important;
  padding-left: var(--sp-4);
  background: var(--card);
}
.board :deep(.date-range-highlight) {
  position: absolute;
  height: calc(var(--gv-lower-header-height) - var(--gantt-header-gap) * 0.6);
  top: calc(var(--gv-upper-header-height) + var(--gantt-header-gap) * 0.5);
  border-radius: var(--r-pill);
  background: var(--primary-tint);
}
.board :deep(.current-highlight) {
  position: absolute;
  pointer-events: none;
  z-index: var(--z-sticky);
  width: 1px;
  background: var(--link);
}
.board :deep(.current-ball-highlight) {
  position: absolute;
  pointer-events: none;
  z-index: calc(var(--z-sticky) + 3);
  border-radius: 50%;
  background: var(--link);
}
.board :deep(.current-date-highlight) {
  border-radius: var(--r-sm);
  background: var(--text);
  color: var(--bg);
}
.board :deep(.gantt) {
  position: absolute;
  user-select: none;
}
.board :deep(.grid-background) {
  fill: none;
}
.board :deep(.grid-row) {
  fill: var(--card);
}
.board :deep(.row-line) {
  stroke: var(--divider);
}
.board :deep(.tick) {
  stroke: var(--divider);
  stroke-width: var(--stroke-hair);
}
.board :deep(.tick.thick) {
  stroke: var(--text-3);
  stroke-opacity: var(--op-faint);
  stroke-width: var(--stroke-fine);
}
.board :deep(.arrow) {
  fill: none;
  stroke: var(--text-2);
  stroke-width: var(--stroke-base);
}
.board :deep(.bar-wrapper) {
  cursor: pointer;
  outline: none;
}
.board :deep(.bar-wrapper .bar) {
  fill: var(--card-sunken);
  stroke: var(--link);
  stroke-width: var(--stroke-base);
  transition: stroke-width var(--dur) var(--ease-out);
}
.board :deep(.bar-wrapper.is-selected .bar),
.board :deep(.bar-wrapper:focus-visible .bar) {
  stroke-width: var(--focus-w);
}
.board :deep(.bar-wrapper:focus-visible .bar) {
  stroke: var(--focus);
}
.board :deep(.bar-wrapper:focus-visible) {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
.board :deep(.bar-progress) {
  fill: color-mix(in srgb, var(--primary) 45%, transparent);
}
.board :deep(.bar-label) {
  fill: var(--text);
  dominant-baseline: central;
  font-family: var(--font-ui);
  font-size: var(--fs-sm);
  pointer-events: none;
}
.board :deep(.bar-label.big) {
  fill: var(--text);
  text-anchor: start;
}
.board :deep(.handle) {
  fill: var(--link);
  opacity: 0;
  transition: opacity var(--dur) var(--ease-out);
}
.board :deep(.handle.active),
.board :deep(.handle.visible) {
  cursor: ew-resize;
  opacity: 1;
}
.board :deep(.handle.progress) {
  display: none;
}
.board :deep(.hit-area) {
  fill: transparent;
}
.board :deep(.link-handle) {
  fill: var(--card);
  stroke: var(--link);
  stroke-width: var(--stroke-base);
  cursor: crosshair;
  opacity: 0;
  pointer-events: none;
  touch-action: none;
  transition: opacity var(--dur) var(--ease-out);
}
.board :deep(.bar-wrapper:hover .link-handle),
.board :deep(.bar-wrapper:focus-within .link-handle),
.board :deep(.bar-wrapper.is-selected .link-handle) {
  opacity: 1;
  pointer-events: all;
}
.board :deep(.link-preview) {
  stroke: var(--link);
  stroke-width: var(--stroke-strong);
  stroke-dasharray: 4;
  pointer-events: none;
}
.panel {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  padding: var(--sp-4);
  border-radius: var(--r-sm);
  background: var(--card);
  box-shadow: var(--card-shadow);
}
.summary {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
  margin: 0;
  color: var(--text);
  text-align: left;
  overflow-wrap: anywhere;
}
.actions,
.add {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2);
}
.deps {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.deps li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
}
.dep-name {
  min-width: 0;
  color: var(--text);
  font-size: var(--fs-sm);
  overflow-wrap: anywhere;
}
</style>
