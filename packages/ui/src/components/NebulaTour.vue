<script setup lang="ts">
import { computed, nextTick, onMounted, onScopeDispose, ref, shallowRef, useId, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaPopover from './NebulaPopover.vue'
import { useI18n } from '../utils/i18n'
import { useLayer } from '../utils/layers'
import { POINT_MARGIN } from '../utils/popoverLayer'
import { BP, useMedia } from '../utils/useMedia'
import { useReducedMotion } from '../utils/useReducedMotion'
import { clamp } from '../utils/number'

export interface TourStep {
  target: string
  title: string
  text: string
}

const GLOBE_OFFSET = 12
const SMALL_CONTAINER = 480

const props = defineProps<{ modelValue: boolean; steps: TourStep[]; index?: number }>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'update:index': [index: number]
  finish: []
  skip: []
  'step-missing': [index: number]
}>()

const i18n = useI18n()
const mobile = useMedia(BP.mobile)
const reduced = useReducedMotion()
const uid = useId()
const globeId = `${uid}-globe`
const host = ref<HTMLElement | null>(null)
const current = ref<number | null>(null)
const target = shallowRef<HTMLElement | null>(null)
const rect = shallowRef<DOMRect | null>(null)
const globe = shallowRef<{ w: number; h: number } | null>(null)
const hostWidth = ref(0)
const hasPrevious = ref(false)
const hasNext = ref(false)

const step = computed(() => (current.value === null ? undefined : props.steps[current.value]))
const layer = useLayer(
  computed(() => current.value !== null),
  { onEscape: skip },
)

function resolve(candidate: TourStep): HTMLElement | null {
  let element: HTMLElement | null
  try {
    element = document.querySelector<HTMLElement>(candidate.target)
  } catch {
    return null
  }
  if (!element) return null
  const { width, height } = element.getBoundingClientRect()
  return width > 0 && height > 0 && getComputedStyle(element).visibility !== 'hidden' ? element : null
}

const reachable = (candidate: TourStep): boolean => resolve(candidate) !== null

function seek(from: number, direction: 1 | -1): boolean {
  for (let index = from; index >= 0 && index < props.steps.length; index += direction) {
    const element = resolve(props.steps[index])
    if (element) {
      void show(index, element)
      return true
    }
    emit('step-missing', index)
  }
  return false
}

async function show(index: number, element: HTMLElement): Promise<void> {
  const moved = current.value !== index
  current.value = index
  target.value = element
  hasPrevious.value = props.steps.slice(0, index).some(reachable)
  hasNext.value = props.steps.slice(index + 1).some(reachable)
  if (moved && index !== props.index) emit('update:index', index)
  element.scrollIntoView?.({ block: 'center', inline: 'nearest', behavior: reduced.value ? 'auto' : 'smooth' })
  await measure()
  if (moved) document.getElementById(globeId)?.focus({ preventScroll: true })
}

async function measure(): Promise<void> {
  if (!target.value) return
  rect.value = target.value.getBoundingClientRect()
  globe.value = null
  await nextTick()
  const surface = document.getElementById(globeId)
  if (!surface) return
  hostWidth.value = host.value!.clientWidth
  globe.value = { w: surface.offsetWidth, h: surface.offsetHeight }
}

function close(): void {
  current.value = null
  target.value = null
  emit('update:modelValue', false)
}

function skip(): void {
  emit('skip')
  close()
}

function next(): void {
  if (current.value === null || seek(current.value + 1, 1)) return
  emit('finish')
  close()
}

function prev(): void {
  if (current.value !== null) seek(current.value - 1, -1)
}

function start(): void {
  const from = clamp(props.index ?? 0, 0, props.steps.length - 1)
  if (!seek(from, 1)) close()
}

function refresh(): void {
  if (current.value !== null && !seek(current.value, 1)) close()
}

function follow(): void {
  if (!step.value) return
  const element = resolve(step.value)
  if (!element) return refresh()
  target.value = element
  rect.value = element.getBoundingClientRect()
}

function checkTarget(): void {
  if (step.value && !resolve(step.value)) refresh()
}

function onResize(): void {
  follow()
  void measure()
}

function onKeydown(event: KeyboardEvent): void {
  if ((event.target as HTMLElement).closest('input,textarea,select')) return
  if (event.key === 'ArrowRight') next()
  else if (event.key === 'ArrowLeft') prev()
  else return
  event.preventDefault()
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) start()
    else {
      current.value = null
      target.value = null
    }
  },
  { flush: 'post' },
)
watch(
  () => props.index,
  (index) => {
    if (index === undefined || current.value === null || index === current.value) return
    seek(index, index > current.value ? 1 : -1)
  },
)
watch(() => props.steps.map((candidate) => candidate.target).join('\n'), refresh, { flush: 'post' })

const watcher = new MutationObserver(checkTarget)

onMounted(() => {
  watcher.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'style', 'class'] })
  window.addEventListener('scroll', follow, true)
  window.addEventListener('resize', onResize)
  if (props.modelValue) start()
})
onScopeDispose(() => {
  watcher.disconnect()
  window.removeEventListener('scroll', follow, true)
  window.removeEventListener('resize', onResize)
})

const mode = computed<'anchored' | 'full' | 'popup'>(() => {
  const size = globe.value
  const area = rect.value
  if (!size || !area) return 'anchored'
  const room = Math.max(area.top, window.innerHeight - area.bottom)
  const fits = size.w <= window.innerWidth - POINT_MARGIN * 2 && size.h + GLOBE_OFFSET + POINT_MARGIN <= room
  if (fits) return 'anchored'
  if (mobile.value) return 'full'
  return hostWidth.value > 0 && hostWidth.value < SMALL_CONTAINER ? 'popup' : 'anchored'
})

const cut = computed(() => {
  const area = rect.value!
  return {
    top: `calc(${area.top}px - var(--sp-2))`,
    left: `calc(${area.left}px - var(--sp-2))`,
    width: `calc(${area.width}px + var(--sp-2) * 2)`,
    height: `calc(${area.height}px + var(--sp-2) * 2)`,
    zIndex: layer.zIndex(0),
  }
})
const counter = computed(() => ({ n: current.value! + 1, total: props.steps.length }))
</script>

<template>
  <div ref="host" class="nebula-tour">
    <template v-if="step">
      <Teleport to="body">
        <div class="nebula-tour-cut" :style="cut" />
      </Teleport>
      <NebulaPopover
        :id="globeId"
        :model-value="true"
        :anchor="target"
        :offset="GLOBE_OFFSET"
        :dismissible="false"
        class="nebula-tour-globe"
        :class="`is-${mode}`"
        :aria-label="step.title"
        @keydown="onKeydown"
      >
        <div class="nebula-tour-content" aria-live="polite">
          <slot name="step" :step="step" :index="current!" :next="next" :prev="prev">
            <h3>{{ step.title }}</h3>
            <p>{{ step.text }}</p>
          </slot>
        </div>
        <div class="nebula-tour-foot">
          <span class="nebula-tour-count n-num" aria-hidden="true">{{ counter.n }} / {{ counter.total }}</span>
          <span class="sr-only" aria-live="polite">{{ i18n.t('nebula.tour.position', counter) }}</span>
          <NebulaButton class="nebula-tour-skip" variant="bordered" size="sm" icon="close" @click="skip">{{ i18n.t('nebula.tour.skip') }}</NebulaButton>
          <NebulaButton class="nebula-tour-prev" variant="bordered" size="sm" icon="left" :disabled="!hasPrevious" @click="prev">
            {{ i18n.t('nebula.tour.previous') }}
          </NebulaButton>
          <NebulaButton class="nebula-tour-next" size="sm" :icon="hasNext ? 'right' : 'check'" @click="next">
            {{ i18n.t(hasNext ? 'nebula.tour.next' : 'nebula.tour.finish') }}
          </NebulaButton>
        </div>
      </NebulaPopover>
    </template>
  </div>
</template>

<style>
.nebula-tour {
  width: 100%;
}
.nebula-tour-cut {
  position: fixed;
  border-radius: var(--r-md);
  box-shadow: 0 0 0 100vmax var(--scrim);
  pointer-events: none;
}
.nebula-tour-content h3 {
  margin-bottom: var(--sp-2);
  font-size: var(--fs-lg);
}
.nebula-tour-foot {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
  gap: var(--sp-3);
  margin-top: var(--sp-4);
}
.nebula-tour-count {
  margin-right: auto;
  color: var(--text-2);
  text-align: center;
}
.popover.nebula-tour-globe.is-full {
  top: 0 !important;
  right: 0;
  bottom: 0;
  left: 0 !important;
  width: auto;
  max-width: none;
  max-height: none;
  border-radius: 0;
  outline-offset: calc(var(--focus-w) * -1);
}
.popover.nebula-tour-globe.is-popup {
  top: 50% !important;
  left: 50% !important;
  translate: -50% -50%;
}
</style>
