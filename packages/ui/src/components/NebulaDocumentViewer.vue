<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaAlert from './NebulaAlert.vue'
import NebulaLoader from './NebulaLoader.vue'
import { useI18n } from '../utils/i18n'
import { clamp } from '../utils/number'
import { loadPdfLibrary, type PdfDocument, type PdfLoadingTask, type PdfRenderTask } from '../utils/pdfViewerConfig'

const MIN_SCALE = 0.25
const MAX_SCALE = 4
const MAX_PIXELS = 16_777_216
const MAX_DEVICE_RATIO = 2
const MAX_TEXT = 50_000

const props = withDefaults(defineProps<{ src: string | ArrayBuffer | Uint8Array; page?: number | string; scale?: number | string; label?: string }>(), {
  page: 1,
  scale: 1,
})
const emit = defineEmits<{ 'update:page': [page: number]; load: [info: { pages: number }]; error: [error: Error] }>()

const i18n = useI18n()
const root = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const status = ref<'loading' | 'ready' | 'error'>('loading')
const total = ref(0)
const current = ref(1)
const pageText = ref('')
const failure = shallowRef<Error | null>(null)
const protectedFile = ref(false)

let generation = 0
let drawing = 0
let task: PdfLoadingTask | undefined
let opened: PdfDocument | undefined
let renderTask: PdfRenderTask | undefined

const heading = computed(() => props.label || i18n.t('nebula.documentviewer.label'))
const pageLabel = computed(() => i18n.t('nebula.documentviewer.pageOf', { n: current.value, total: total.value }))
const message = computed(() => i18n.t(protectedFile.value ? 'nebula.documentviewer.protected' : 'nebula.documentviewer.error'))
const spokenText = computed(() => pageText.value || i18n.t('nebula.documentviewer.noText'))

const toNumber = (value: unknown): number => (typeof value === 'string' && value.trim() !== '' ? Number(value) : typeof value === 'number' ? value : Number.NaN)
const clampPage = (value: unknown, pages: number): number => {
  const page = toNumber(value)
  return Number.isFinite(page) ? clamp(Math.round(page), 1, pages) : 1
}

function copyOf(source: string | ArrayBuffer | Uint8Array) {
  if (typeof source === 'string') return { url: source }
  return { data: source instanceof Uint8Array ? source.slice() : new Uint8Array(source.slice(0)) }
}

function release() {
  const previous = task
  task = undefined
  opened = undefined
  renderTask?.cancel()
  renderTask = undefined
  if (previous) void Promise.resolve(previous.destroy()).catch(() => undefined)
}

function fail(reason: unknown) {
  const error = reason instanceof Error ? reason : new Error(String(reason))
  protectedFile.value = error.name === 'PasswordException'
  failure.value = error
  status.value = 'error'
  emit('error', error)
}

const effectiveScale = (width: number, height: number, ratio: number) => {
  const requested = toNumber(props.scale)
  const wanted = Number.isFinite(requested) ? clamp(requested, MIN_SCALE, MAX_SCALE) : 1
  const fit = Math.sqrt(MAX_PIXELS / Math.max(1, width * height * ratio * ratio))
  return Math.min(wanted, fit)
}

function collectText(items: { str?: string }[]): string {
  let text = ''
  for (const item of items) {
    text = `${text} ${item.str ?? ''}`.replace(/\s+/g, ' ')
    if (text.length >= MAX_TEXT + 1) break
  }
  return text.trim().slice(0, MAX_TEXT)
}

async function draw() {
  const sequence = ++drawing
  const doc = opened
  const surface = canvas.value
  if (!doc || !surface) return
  const previous = renderTask
  if (previous) {
    previous.cancel()
    await previous.promise.catch(() => undefined)
  }
  if (sequence !== drawing) return
  try {
    const page = await doc.getPage(current.value)
    if (sequence !== drawing) return
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_RATIO)
    const unit = page.getViewport({ scale: 1 })
    const viewport = page.getViewport({ scale: effectiveScale(unit.width, unit.height, ratio) })
    surface.width = Math.max(1, Math.floor(viewport.width * ratio))
    surface.height = Math.max(1, Math.floor(viewport.height * ratio))
    surface.style.aspectRatio = `${surface.width} / ${surface.height}`
    surface.style.width = `${Math.floor(viewport.width)}px`
    const running = page.render({ canvas: surface, viewport, transform: [ratio, 0, 0, ratio, 0, 0] })
    renderTask = running
    await running.promise
    if (sequence !== drawing) return
    renderTask = undefined
    const content = await page.getTextContent().catch(() => ({ items: [] }))
    if (sequence !== drawing) return
    pageText.value = collectText(content.items)
  } catch (reason) {
    if (sequence !== drawing || (reason instanceof Error && reason.name === 'RenderingCancelledException')) return
    fail(reason)
  }
}

async function open() {
  const mine = ++generation
  drawing += 1
  release()
  status.value = 'loading'
  failure.value = null
  protectedFile.value = false
  pageText.value = ''
  total.value = 0
  try {
    const library = await loadPdfLibrary()
    if (mine !== generation) return
    const loading = library.getDocument(copyOf(props.src))
    task = loading
    const doc = await loading.promise
    if (mine !== generation) return
    if (!(doc.numPages >= 1)) throw new Error(i18n.t('nebula.documentviewer.error'))
    opened = doc
    total.value = doc.numPages
    current.value = clampPage(props.page, doc.numPages)
    if (current.value !== props.page) emit('update:page', current.value)
    status.value = 'ready'
    emit('load', { pages: doc.numPages })
    await nextTick()
    await draw()
  } catch (reason) {
    if (mine === generation) fail(reason)
  }
}

function restoreFocus() {
  const active = window.document.activeElement
  if (active instanceof HTMLButtonElement && active.disabled && root.value?.contains(active)) root.value.focus()
}

async function go(value: number) {
  if (status.value !== 'ready') return
  const next = clampPage(value, total.value)
  if (next === current.value) return
  current.value = next
  emit('update:page', next)
  void draw()
  await nextTick()
  restoreFocus()
}

const TARGETS: Record<string, (page: number, pages: number) => number> = {
  ArrowLeft: (page) => page - 1,
  PageUp: (page) => page - 1,
  ArrowRight: (page) => page + 1,
  PageDown: (page) => page + 1,
  Home: () => 1,
  End: (_page, pages) => pages,
}

function onKey(event: KeyboardEvent) {
  const target = Object.hasOwn(TARGETS, event.key) ? TARGETS[event.key] : undefined
  if (!target || event.defaultPrevented || status.value !== 'ready') return
  event.preventDefault()
  void go(target(current.value, total.value))
}

watch(
  () => props.page,
  (value) => {
    if (status.value !== 'ready') return
    const next = clampPage(value, total.value)
    if (next !== value) emit('update:page', next)
    if (next !== current.value) {
      current.value = next
      void draw()
    }
  },
)
watch(() => props.src, open)
watch(() => props.scale, draw)
onMounted(open)
onBeforeUnmount(() => {
  generation += 1
  drawing += 1
  release()
})
</script>

<template>
  <section ref="root" class="viewer" :data-state="status" role="region" tabindex="0" :aria-label="heading" @keydown="onKey">
    <div v-if="status === 'ready'" class="toolbar">
      <NebulaButton icon="left" :label="i18n.t('nebula.documentviewer.previous')" :disabled="current <= 1" @click="go(current - 1)" />
      <span class="status n-num" aria-live="polite">{{ pageLabel }}</span>
      <NebulaButton icon="right" :label="i18n.t('nebula.documentviewer.next')" :disabled="current >= total" @click="go(current + 1)" />
    </div>
    <div class="stage">
      <div v-if="status === 'loading'" class="placeholder">
        <slot name="loading"><NebulaLoader :size="40" :label="i18n.t('nebula.documentviewer.loading')" /></slot>
      </div>
      <div v-else-if="status === 'error'" class="placeholder">
        <slot name="error" :error="failure"
          ><NebulaAlert tone="error">{{ message }}</NebulaAlert></slot
        >
      </div>
      <canvas v-show="status === 'ready'" ref="canvas" class="page" role="img" :aria-label="pageLabel"></canvas>
      <div v-if="status === 'ready'" class="sr-only" role="group" :aria-label="i18n.t('nebula.documentviewer.pageText')">{{ spokenText }}</div>
    </div>
  </section>
</template>

<style scoped>
.viewer {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
}
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--sp-3);
}
.status {
  min-width: var(--sp-9);
  color: var(--text);
  font-size: var(--fs-sm);
  text-align: center;
}
.stage {
  display: flex;
  justify-content: center;
  min-width: 0;
  overflow: auto;
}
.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: var(--sp-9);
  padding: var(--sp-4);
}
.page {
  display: block;
  max-width: 100%;
  height: auto;
  background: var(--card);
  box-shadow: var(--card-shadow);
}
</style>
