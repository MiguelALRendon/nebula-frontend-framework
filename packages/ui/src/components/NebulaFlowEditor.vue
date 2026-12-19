<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaSkeleton from './NebulaSkeleton.vue'
import NebulaAlert from './NebulaAlert.vue'
import { useI18n } from '../utils/i18n'
import { flowLoader } from '../utils/lazy/flow'
import { useReducedMotion } from '../utils/useReducedMotion'
import { addEdge, addNode, cleanModel, edgeProblem, removeEdge, removeNode, setPosition } from '../utils/flowModel'
import { EDGE_PROBLEM_KEYS, type FlowErrorReason, type FlowInstance, type FlowLibrary, type FlowModel, type FlowNode } from '../utils/flowTypes'

const STEP = 10
const BIG_STEP = 50
const FIT_MS = 150
const MOVES: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
const PANEL_MOVES = [
  { id: 'moveLeft', icon: 'left', key: 'ArrowLeft' },
  { id: 'moveRight', icon: 'right', key: 'ArrowRight' },
  { id: 'moveUp', icon: 'up', key: 'ArrowUp' },
  { id: 'moveDown', icon: 'arrowdown', key: 'ArrowDown' },
] as const

const props = withDefaults(defineProps<{ modelValue?: FlowModel; label?: string; readonly?: boolean }>(), {
  modelValue: () => ({ nodes: [], edges: [] }),
})
const emit = defineEmits<{ 'update:modelValue': [model: FlowModel]; 'node-select': [id: string]; error: [reason: FlowErrorReason] }>()

const i18n = useI18n()
const reduced = useReducedMotion()
const canvas = ref<HTMLElement | null>(null)
const status = ref<'loading' | 'ready' | 'error'>('loading')
const library = shallowRef<FlowLibrary | null>(null)
const selected = ref<string | null>(null)
const linkFrom = ref<string | null>(null)
const announcement = ref('')

let instance: FlowInstance | undefined
let alive = true

const cleaned = computed(() => cleanModel(props.modelValue))
const model = computed(() => cleaned.value.model)
const heading = computed(() => props.label || i18n.t('nebula.floweditor.label'))
const byId = computed(() => new Map(model.value.nodes.map((node) => [node.id, node])))
const current = computed(() => (selected.value ? (byId.value.get(selected.value) ?? null) : null))
const connectionsOf = computed(() => {
  const id = selected.value
  return id ? model.value.edges.filter((edge) => edge.source === id || edge.target === id) : []
})
const description = computed(() => i18n.t('nebula.floweditor.canvas', { nodes: model.value.nodes.length, edges: model.value.edges.length }))
const flowNodes = computed(() =>
  model.value.nodes.map((node) => ({
    id: node.id,
    type: 'default',
    label: node.label,
    position: { ...node.position },
    class: [selected.value === node.id && 'is-selected', linkFrom.value === node.id && 'is-source'].filter(Boolean).join(' '),
    ariaLabel: describe(node),
    domAttributes: { 'aria-roledescription': i18n.t('nebula.floweditor.nodeRole') },
  })),
)
const flowEdges = computed(() =>
  model.value.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    focusable: false,
    ariaLabel: i18n.t('nebula.floweditor.connection', { source: nameOf(edge.source), target: nameOf(edge.target) }),
    domAttributes: { 'aria-roledescription': i18n.t('nebula.floweditor.edgeRole') },
  })),
)

function nameOf(id: string): string {
  return byId.value.get(id)?.label || id
}

function describe(node: FlowNode): string {
  const count = model.value.edges.filter((edge) => edge.source === node.id || edge.target === node.id).length
  return i18n.t('nebula.floweditor.node', { label: node.label || node.id, connections: count })
}

function commit(next: FlowModel, message: string): void {
  emit('update:modelValue', next)
  announcement.value = message
}

function choose(id: string): void {
  selected.value = id
  emit('node-select', id)
  announcement.value = i18n.t('nebula.floweditor.selected', { label: nameOf(id) })
}

function connect(source: string, target: string): void {
  linkFrom.value = null
  const problem = edgeProblem(model.value.nodes, model.value.edges, source, target)
  if (problem) {
    emit('error', 'invalid-edge')
    announcement.value = i18n.t(`nebula.floweditor.${EDGE_PROBLEM_KEYS[problem]}`)
    return
  }
  commit(addEdge(model.value, source, target), i18n.t('nebula.floweditor.connected', { source: nameOf(source), target: nameOf(target) }))
}

function startLink(id: string): void {
  linkFrom.value = id
  announcement.value = i18n.t('nebula.floweditor.connecting', { label: nameOf(id) })
}

function cancelLink(): void {
  linkFrom.value = null
  announcement.value = i18n.t('nebula.floweditor.cancelled')
}

function toggleLink(id: string): void {
  if (linkFrom.value === null) startLink(id)
  else if (linkFrom.value === id) cancelLink()
  else connect(linkFrom.value, id)
}

function shift(node: FlowNode, dx: number, dy: number): void {
  if (props.readonly) return
  const x = node.position.x + dx
  const y = node.position.y + dy
  commit(setPosition(model.value, node.id, x, y), i18n.t('nebula.floweditor.moved', { label: nameOf(node.id), x, y }))
}

function add(): void {
  const { model: next, node } = addNode(model.value, (n) => i18n.t('nebula.floweditor.newNode', { n }))
  commit(next, i18n.t('nebula.floweditor.added', { label: node.label }))
  selected.value = node.id
  void nextTick(fit)
}

function remove(id: string): void {
  if (props.readonly) return
  const label = nameOf(id)
  commit(removeNode(model.value, id), i18n.t('nebula.floweditor.deleted', { label }))
  if (linkFrom.value === id) linkFrom.value = null
  selected.value = null
  void nextTick(() => canvas.value?.focus())
}

function removeConnection(id: string): void {
  const edge = model.value.edges.find((item) => item.id === id)
  if (!edge) return
  commit(removeEdge(model.value, id), i18n.t('nebula.floweditor.disconnected', { source: nameOf(edge.source), target: nameOf(edge.target) }))
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && linkFrom.value !== null) {
    event.preventDefault()
    cancelLink()
    return
  }
  const id = (event.target as HTMLElement).closest<HTMLElement>('.vue-flow__node')?.dataset.id
  const node = id ? byId.value.get(id) : undefined
  if (!node || event.ctrlKey || event.metaKey || event.altKey) return
  const move = Object.hasOwn(MOVES, event.key) ? MOVES[event.key] : undefined
  if (move) {
    const size = event.shiftKey ? BIG_STEP : STEP
    shift(node, move[0] * size, move[1] * size)
  } else if (event.key === 'Enter' || event.key === ' ') choose(node.id)
  else if ((event.key === 'Delete' || event.key === 'Backspace') && !props.readonly) remove(node.id)
  else if ((event.key === 'c' || event.key === 'C') && !props.readonly) {
    selected.value = node.id
    toggleLink(node.id)
  } else return
  event.preventDefault()
}

function onReady(ready: FlowInstance): void {
  instance = ready
}

function onNodeClick({ node }: { node: { id: string } }): void {
  if (!byId.value.has(node.id)) return
  if (linkFrom.value !== null && linkFrom.value !== node.id && !props.readonly) connect(linkFrom.value, node.id)
  else choose(node.id)
}

function onDragStop({ node }: { node: { id: string; position: { x: number; y: number } } }): void {
  const known = byId.value.get(node.id)
  if (props.readonly || !known) return
  const { x, y } = node.position
  if (known.position.x === Math.round(x) && known.position.y === Math.round(y)) return
  commit(setPosition(model.value, node.id, x, y), i18n.t('nebula.floweditor.moved', { label: nameOf(node.id), x: Math.round(x), y: Math.round(y) }))
}

function onConnect(connection: { source: string; target: string }): void {
  if (!props.readonly) connect(connection.source, connection.target)
}

const motion = () => ({ duration: reduced.value ? 0 : FIT_MS })
const zoomIn = () => void instance?.zoomIn(motion())
const zoomOut = () => void instance?.zoomOut(motion())
const fit = () => void instance?.fitView({ ...motion(), padding: 0.2 })

async function start(): Promise<void> {
  try {
    library.value = await flowLoader.load()
    if (!alive) return
    status.value = 'ready'
  } catch {
    if (!alive) return
    status.value = 'error'
    emit('error', 'load-failed')
  }
}

watch(
  cleaned,
  (next) => {
    for (const reason of next.errors) emit('error', reason)
    if (selected.value && !byId.value.has(selected.value)) selected.value = null
    if (linkFrom.value && !byId.value.has(linkFrom.value)) linkFrom.value = null
  },
  { immediate: true },
)

onMounted(() => void start())
onBeforeUnmount(() => {
  alive = false
  instance = undefined
})
</script>

<template>
  <section class="flow" :data-state="status" role="region" :aria-label="heading">
    <div class="toolbar" role="group" :aria-label="i18n.t('nebula.floweditor.controls')">
      <NebulaButton v-if="!readonly" size="sm" icon="plus" :disabled="status !== 'ready'" @click="add">{{ i18n.t('nebula.floweditor.addNode') }}</NebulaButton>
      <NebulaButton size="sm" variant="bordered" icon="zoom-in" :label="i18n.t('nebula.floweditor.zoomIn')" :disabled="status !== 'ready'" @click="zoomIn" />
      <NebulaButton size="sm" variant="bordered" icon="zoom-out" :label="i18n.t('nebula.floweditor.zoomOut')" :disabled="status !== 'ready'" @click="zoomOut" />
      <NebulaButton size="sm" variant="bordered" icon="maximize" :label="i18n.t('nebula.floweditor.fit')" :disabled="status !== 'ready'" @click="fit" />
    </div>
    <div v-if="status === 'loading'" class="state" role="status" :aria-label="i18n.t('nebula.floweditor.loading')">
      <NebulaSkeleton h="2rem" />
      <NebulaSkeleton h="2rem" />
      <NebulaSkeleton h="2rem" />
    </div>
    <NebulaAlert v-else-if="status === 'error'" tone="error">{{ i18n.t('nebula.floweditor.loadError') }}</NebulaAlert>
    <p v-else-if="model.nodes.length === 0" class="empty" role="status">{{ i18n.t('nebula.floweditor.empty') }}</p>
    <div
      v-if="library && status === 'ready'"
      ref="canvas"
      class="canvas"
      role="application"
      tabindex="-1"
      :aria-label="`${heading}. ${description}`"
      @keydown="onKeydown"
    >
      <component
        :is="library.VueFlow"
        :nodes="flowNodes"
        :edges="flowEdges"
        :nodes-draggable="!readonly"
        :nodes-connectable="!readonly"
        :elements-selectable="false"
        :edges-focusable="false"
        :disable-keyboard-a11y="true"
        :delete-key-code="null"
        :selection-key-code="null"
        :multi-selection-key-code="null"
        :pan-activation-key-code="null"
        :zoom-activation-key-code="null"
        :zoom-on-scroll="false"
        :zoom-on-double-click="false"
        :prevent-scrolling="false"
        :fit-view-on-init="true"
        @pane-ready="onReady"
        @node-click="onNodeClick"
        @node-drag-stop="onDragStop"
        @connect="onConnect"
      />
    </div>
    <div v-if="current && !readonly" class="panel" role="group" :aria-label="i18n.t('nebula.floweditor.edit', { label: current.label || current.id })">
      <p class="summary n-num">
        <strong>{{ current.label || current.id }}</strong>
        <span>{{ current.position.x }}, {{ current.position.y }}</span>
      </p>
      <div class="actions">
        <NebulaButton
          v-for="move in PANEL_MOVES"
          :key="move.id"
          size="sm"
          variant="bordered"
          :icon="move.icon"
          @click="shift(current, MOVES[move.key][0] * STEP, MOVES[move.key][1] * STEP)"
          >{{ i18n.t(`nebula.floweditor.${move.id}`) }}</NebulaButton
        >
        <NebulaButton size="sm" variant="bordered" icon="link" :aria-pressed="linkFrom === current.id" @click="toggleLink(current.id)">{{
          i18n.t(linkFrom === current.id ? 'nebula.floweditor.cancelConnect' : 'nebula.floweditor.connect')
        }}</NebulaButton>
        <NebulaButton size="sm" variant="bordered" icon="trash" danger @click="remove(current.id)">{{ i18n.t('nebula.floweditor.deleteNode') }}</NebulaButton>
      </div>
      <p v-if="linkFrom === current.id" class="muted" role="status">{{ i18n.t('nebula.floweditor.connecting', { label: current.label || current.id }) }}</p>
      <ul v-if="connectionsOf.length > 0" class="deps" :aria-label="i18n.t('nebula.floweditor.connections')">
        <li v-for="edge in connectionsOf" :key="edge.id">
          <span class="dep-name">{{ i18n.t('nebula.floweditor.connection', { source: nameOf(edge.source), target: nameOf(edge.target) }) }}</span>
          <NebulaButton
            size="sm"
            variant="bordered"
            icon="minus"
            :label="i18n.t('nebula.floweditor.removeConnection', { source: nameOf(edge.source), target: nameOf(edge.target) })"
            @click="removeConnection(edge.id)"
          />
        </li>
      </ul>
      <p v-else class="muted">{{ i18n.t('nebula.floweditor.noConnections') }}</p>
    </div>
    <div class="sr-only" aria-live="polite">{{ announcement }}</div>
  </section>
</template>

<style scoped>
.flow {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
}
.toolbar,
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2);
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
.canvas {
  position: relative;
  width: 100%;
  min-width: 0;
  height: calc(var(--h-control) * 10);
  overflow: hidden;
  border-radius: var(--r-sm);
  background: var(--card);
  box-shadow: var(--card-shadow);
}
.canvas:focus-visible {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: calc(var(--focus-w) * -1);
}
.canvas :deep(.vue-flow) {
  position: relative;
  z-index: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  direction: ltr;
}
.canvas :deep(.vue-flow__container) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.canvas :deep(.vue-flow__pane) {
  z-index: 1;
  cursor: grab;
}
.canvas :deep(.vue-flow__pane.dragging) {
  cursor: grabbing;
}
.canvas :deep(.vue-flow__transformationpane) {
  z-index: 2;
  transform-origin: 0 0;
  pointer-events: none;
}
.canvas :deep(.vue-flow__viewport) {
  z-index: 4;
  overflow: clip;
}
.canvas :deep(.vue-flow__edges) {
  overflow: visible;
  pointer-events: none;
}
.canvas :deep(.vue-flow__edge-path),
.canvas :deep(.vue-flow__connection-path) {
  fill: none;
  stroke: var(--text-2);
  stroke-width: var(--stroke-strong);
}
.canvas :deep(.vue-flow__connection-path) {
  stroke: var(--link);
  stroke-dasharray: 4;
}
.canvas :deep(.vue-flow__connection) {
  pointer-events: none;
}
.canvas :deep(.vue-flow__nodes) {
  pointer-events: none;
  transform-origin: 0 0;
}
.canvas :deep(.vue-flow__node) {
  position: absolute;
  box-sizing: border-box;
  min-width: calc(var(--tap) * 4);
  max-width: calc(var(--tap) * 9);
  padding: var(--sp-2) var(--sp-4);
  border-radius: var(--r-sm);
  background: var(--surface);
  box-shadow: var(--elev-2), var(--ring-primary);
  color: var(--text);
  font-family: var(--font-ui);
  font-size: var(--fs-sm);
  line-height: var(--lh-ui);
  text-align: center;
  overflow-wrap: anywhere;
  pointer-events: all;
  cursor: pointer;
  user-select: none;
  transform-origin: 0 0;
  transition: box-shadow var(--dur) var(--ease-out);
}
.canvas :deep(.vue-flow__node.draggable) {
  cursor: grab;
}
.canvas :deep(.vue-flow__node.dragging) {
  cursor: grabbing;
}
.canvas :deep(.vue-flow__node.is-selected) {
  box-shadow: var(--inset), var(--ring-primary);
  background: var(--primary-tint);
}
.canvas :deep(.vue-flow__node.is-source) {
  outline: var(--focus-w) dashed var(--link);
  outline-offset: var(--focus-off);
}
.canvas :deep(.vue-flow__node:focus-visible) {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
.canvas :deep(.vue-flow__handle) {
  position: absolute;
  min-width: var(--tap);
  min-height: var(--tap);
  width: var(--tap);
  height: var(--tap);
  border-radius: 50%;
  background: var(--card);
  box-shadow: var(--ring-primary);
  pointer-events: none;
}
.canvas :deep(.vue-flow__handle.connectable) {
  pointer-events: all;
  cursor: crosshair;
}
.canvas :deep(.vue-flow__handle-top) {
  top: 0;
  left: 50%;
  transform: translate(-50%, -50%);
}
.canvas :deep(.vue-flow__handle-bottom) {
  bottom: 0;
  left: 50%;
  transform: translate(-50%, 50%);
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
  overflow-wrap: anywhere;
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
@media (prefers-reduced-motion: reduce) {
  .canvas :deep(.vue-flow__node) {
    transition: none;
  }
}
</style>
