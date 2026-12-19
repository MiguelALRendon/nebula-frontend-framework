<script lang="ts">
export interface LightboxImage {
  src: string
  alt: string
  caption?: string
  mimeType?: string
}

const IMAGE_EXTENSION = /\.(png|jpe?g|gif|webp|avif|svg)$/i

function isImage({ src, mimeType }: LightboxImage): boolean {
  if (mimeType) return /^image\//i.test(mimeType)
  if (/^data:/i.test(src)) return /^data:image\//i.test(src)
  return IMAGE_EXTENSION.test(src.split(/[?#]/)[0])
}
</script>

<script setup lang="ts">
import { computed, nextTick, ref, toRef, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import { useI18n } from '../utils/i18n'
import { useOverlay } from '../utils/useOverlay'

const props = defineProps<{ modelValue: boolean; images: LightboxImage[]; index?: number }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean]; 'update:index': [value: number]; 'invalid-source': [index: number] }>()

const i18n = useI18n()
const panel = ref<HTMLElement | null>(null)
const open = toRef(props, 'modelValue')
const overlay = useOverlay(open, panel, close)

const startIndex = (): number => (Number.isFinite(props.index) ? props.index! : 0)
const current = ref(startIndex())
const valid = computed(() => props.images.flatMap((image, index) => (isImage(image) ? [{ image, index }] : [])))
const position = computed(() => {
  const found = valid.value.findIndex((entry) => entry.index >= current.value)
  return found < 0 ? valid.value.length - 1 : found
})
const shown = computed(() => valid.value[position.value])
const counter = computed(() => ({ n: position.value + 1, total: valid.value.length }))

watch(
  () => props.index,
  (index) => {
    if (index !== undefined) current.value = startIndex()
  },
)
watch(open, (isOpen) => {
  if (isOpen) current.value = startIndex()
})
watch(
  () => shown.value?.index,
  (index) => {
    if (index === undefined || index === current.value) return
    current.value = index
    emit('update:index', index)
  },
  { flush: 'post' },
)
watch(
  [open, () => props.images.map(({ src, mimeType }) => `${mimeType ?? ''} ${src}`).join('\n')],
  ([isOpen]) => {
    if (isOpen) report()
  },
  { immediate: true },
)

function report(): void {
  props.images.forEach((image, index) => {
    if (!isImage(image)) emit('invalid-source', index)
    else if (typeof image.alt !== 'string') console.warn(`NebulaLightbox: la imagen ${index} no declara alt.`)
  })
}

function close(): void {
  emit('update:modelValue', false)
}

async function step(delta: number): Promise<void> {
  const target = valid.value[position.value + delta]
  if (!target) return
  current.value = target.index
  emit('update:index', target.index)
  await nextTick()
  const focused = document.activeElement as HTMLButtonElement | null
  if (focused?.disabled || !panel.value?.contains(focused)) panel.value?.querySelector<HTMLElement>('.lightbox-step:not(:disabled)')?.focus()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.defaultPrevented || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
  event.preventDefault()
  step(event.key === 'ArrowLeft' ? -1 : 1)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade" appear>
      <div v-if="modelValue" class="scrim lightbox-scrim" data-modal-layer :style="{ zIndex: overlay.zIndex(0) }" @click="overlay.onScrimClick" />
    </Transition>
    <div class="lightbox-layer" data-modal-layer :style="{ zIndex: overlay.zIndex(1) }">
      <Transition name="pop" appear>
        <div
          v-if="modelValue"
          ref="panel"
          class="glass lightbox"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
          :aria-label="i18n.t('nebula.lightbox.label')"
          @keydown="onKeydown"
        >
          <div class="lightbox-head">
            <NebulaButton class="lightbox-close" icon="close" variant="bordered" size="sm" :label="i18n.t('nebula.lightbox.close')" @click="close" />
          </div>
          <figure v-if="shown" class="lightbox-figure">
            <img :key="shown.index" class="lightbox-image" :src="shown.image.src" :alt="shown.image.alt ?? ''" />
            <figcaption v-if="$slots.caption || shown.image.caption" class="lightbox-caption" tabindex="0">
              <slot name="caption" :image="shown.image" :index="shown.index">{{ shown.image.caption }}</slot>
            </figcaption>
          </figure>
          <p v-else class="lightbox-empty">{{ i18n.t('nebula.lightbox.empty') }}</p>
          <div v-if="shown" class="lightbox-foot">
            <NebulaButton
              class="lightbox-step previous"
              icon="left"
              variant="bordered"
              :label="i18n.t('nebula.lightbox.previous')"
              :disabled="counter.n === 1"
              @click="step(-1)"
            />
            <span class="lightbox-count n-num" aria-hidden="true">{{ counter.n }} / {{ counter.total }}</span>
            <span class="sr-only" aria-live="polite">{{ i18n.t('nebula.lightbox.position', counter) }}</span>
            <NebulaButton
              class="lightbox-step next"
              icon="right"
              variant="bordered"
              :label="i18n.t('nebula.lightbox.next')"
              :disabled="counter.n === counter.total"
              @click="step(1)"
            />
          </div>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<style scoped src="../styles/scrim.css"></style>

<style scoped>
.lightbox-layer {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
  padding: var(--sp-4);
  pointer-events: none;
}
.lightbox {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-height: 0;
  padding: var(--sp-4);
  outline: 0;
  overflow-wrap: anywhere;
  border-radius: var(--r-card);
  background: var(--glass-bg-strong);
  box-shadow: var(--modal-shadow), var(--glass-edge);
  color: var(--text);
  pointer-events: auto;
}
.lightbox-head {
  display: flex;
  justify-content: flex-end;
}
.lightbox-figure {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--sp-3);
  min-height: 0;
  margin: 0;
}
.lightbox-image {
  flex: 1;
  width: 100%;
  min-height: 0;
  object-fit: contain;
}
.lightbox-caption {
  max-height: calc(var(--fs-md) * 4.5);
  overflow-y: auto;
  text-align: center;
}
.lightbox-empty {
  display: grid;
  flex: 1;
  place-items: center;
  text-align: center;
}
.lightbox-foot {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-5);
}
.lightbox-count {
  text-align: center;
}
</style>
