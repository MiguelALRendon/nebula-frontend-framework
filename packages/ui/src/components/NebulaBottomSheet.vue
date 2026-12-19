<script setup lang="ts">
import { nextTick, ref, toRef, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'
import { useDrag, type Point } from '../utils/useDrag'
import { useOverlay } from '../utils/useOverlay'
import { BP, useMedia } from '../utils/useMedia'

const FLICK_PX_PER_MS = 0.5

const props = withDefaults(defineProps<{ modelValue: boolean; title?: string; closeThreshold?: number }>(), { closeThreshold: 0.4 })
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

const i18n = useI18n()
const mobile = useMedia(BP.mobile)
const panel = ref<HTMLElement | null>(null)
const handle = ref<HTMLElement | null>(null)
const open = toRef(props, 'modelValue')
const overlay = useOverlay(open, panel, close)

const offset = ref<Point>({ x: 0, y: 0 })
const dragging = ref(false)
useDrag(handle, offset, ref({ w: 0, h: 0 }), () => ({ x: [0, 0], y: [0, panel.value!.offsetHeight] }), release)

watch(open, (value) => value && rest())

function close(): void {
  emit('update:modelValue', false)
}

function rest(): void {
  offset.value = { x: 0, y: 0 }
  dragging.value = false
}

function grab(): void {
  dragging.value = true
}

function dismisses(velocity: Point): boolean {
  const travelled = offset.value.y
  return travelled > props.closeThreshold * panel.value!.offsetHeight || (travelled > 0 && velocity.y > FLICK_PX_PER_MS)
}

async function release(velocity: Point | null): Promise<void> {
  dragging.value = false
  if (!panel.value) return rest()
  if (velocity && dismisses(velocity)) {
    close()
    await nextTick()
    if (!props.modelValue) return
  }
  rest()
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade" appear>
      <div v-if="modelValue" class="scrim sheet-scrim" data-modal-layer :style="{ zIndex: overlay.zIndex(0) }" @click="overlay.onScrimClick" />
    </Transition>
    <div class="sheet-layer" :class="{ mobile }" data-modal-layer :style="{ zIndex: overlay.zIndex(1) }">
      <Transition :name="mobile ? 'sheet-up' : 'pop'" appear>
        <div
          v-if="modelValue"
          ref="panel"
          class="glass sheet"
          :class="{ dragging }"
          role="dialog"
          aria-modal="true"
          :aria-label="title || i18n.t('nebula.bottomsheet.label')"
          :style="{ translate: offset.y ? `0 ${offset.y}px` : undefined }"
        >
          <div v-if="mobile" ref="handle" class="sheet-handle" :title="i18n.t('nebula.bottomsheet.handle')" @pointerdown="grab">
            <NebulaIcon name="minus" :size="40" />
          </div>
          <div class="sheet-head">
            <div class="sheet-heading">
              <h3 v-if="title">{{ title }}</h3>
            </div>
            <NebulaButton class="sheet-close" icon="close" variant="bordered" size="sm" :label="i18n.t('nebula.bottomsheet.close')" @click="close" />
          </div>
          <div class="sheet-body" tabindex="0"><slot /></div>
          <div v-if="$slots.footer" class="sheet-foot slot-buttons"><slot name="footer" /></div>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<style scoped src="../styles/slot-buttons.css"></style>

<style scoped src="../styles/scrim.css"></style>

<style scoped>
.sheet-layer {
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--sp-4);
  overflow: clip;
  pointer-events: none;
}
.sheet {
  display: flex;
  flex-direction: column;
  width: var(--window-w-md);
  max-width: 100%;
  max-height: 100%;
  min-height: 0;
  overflow-wrap: anywhere;
  border-radius: var(--r-card);
  background: var(--glass-bg-strong);
  box-shadow: var(--modal-shadow), var(--glass-edge);
  color: var(--text);
  pointer-events: auto;
}
.mobile {
  justify-content: flex-end;
  padding: var(--sp-8) 0 0;
}
.mobile .sheet {
  width: 100%;
  border-radius: var(--r-card) var(--r-card) 0 0;
}
.sheet-handle {
  display: flex;
  flex: none;
  justify-content: center;
  align-items: center;
  min-height: var(--tap);
  cursor: grab;
  touch-action: none;
}
.sheet-handle:active {
  cursor: grabbing;
}
.sheet-head {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-4) var(--sp-5) var(--sp-2) var(--sp-6);
}
.sheet-handle + .sheet-head {
  padding-top: 0;
}
.sheet-heading {
  flex: 1;
  min-width: 0;
  max-height: calc(var(--fs-xl) * 4.5);
  overflow-y: auto;
}
.sheet-heading h3 {
  font-size: var(--fs-xl);
}
.sheet-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: var(--sp-2) var(--sp-6) var(--sp-5);
}
.sheet-body:focus-visible {
  outline-offset: calc(var(--focus-w) * -1);
}
.sheet-foot {
  display: flex;
  justify-content: flex-end;
  gap: var(--sp-3);
  padding: var(--sp-4) var(--sp-6) var(--sp-5);
}
.sheet-up-enter-active,
.sheet-up-leave-active {
  transition: transform var(--dur) var(--ease-out);
}
.sheet-up-enter-from,
.sheet-up-leave-to {
  transform: translateY(100%);
}
.sheet:not(.dragging, .sheet-up-enter-active, .sheet-up-leave-active, .pop-enter-active, .pop-leave-active) {
  transition: translate var(--dur) var(--ease-out);
}
</style>
