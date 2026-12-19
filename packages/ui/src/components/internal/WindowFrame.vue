<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from '../../utils/i18n'
import { lastPointer, trackPointer } from '../../utils/pointer'
import { useModalFocus } from '../../utils/useModalFocus'
import NebulaButton from '../NebulaButton.vue'
import NebulaDropdown from '../NebulaDropdown.vue'
import { windowMenuItems, type WindowExtent, type WindowPlace } from '../../utils/windowMenu'

export type WindowSize = 'sm' | 'md' | 'lg'

const props = defineProps<{
  modelValue: boolean
  title: string
  size: WindowSize
  floating?: boolean
  offset?: { x: number; y: number }
  describedby?: string
}>()
const emit = defineEmits<{ close: []; grab: [event: PointerEvent]; place: [where: WindowPlace, panel: HTMLElement]; extent: [size: WindowExtent] }>()
const i18n = useI18n()
trackPointer()
const dlg = ref<HTMLElement>()
const origin = ref('50% 50%')

function onEnter(el: Element) {
  const d = el as HTMLElement
  const left = (window.innerWidth - d.offsetWidth) / 2,
    top = (window.innerHeight - d.offsetHeight) / 2
  origin.value = `${lastPointer.x - left}px ${lastPointer.y - top}px`
  d.style.transformOrigin = origin.value
  ;(d.querySelector<HTMLElement>('[data-autofocus]') ?? d.querySelector<HTMLElement>('input,button,textarea'))?.focus({ preventScroll: true })
}
function onKeydown(event: KeyboardEvent) {
  if (event.repeat && event.key === 'Enter' && (event.target as Element).closest('button')) event.preventDefault()
}
const close = () => emit('close')

function chooseExtent(size: WindowExtent): void {
  dlg.value?.style.removeProperty('width')
  dlg.value?.style.removeProperty('height')
  emit('extent', size)
}

const menuItems = () => windowMenuItems(i18n, (where) => emit('place', where, dlg.value!), chooseExtent)
const { zIndex, onScrimClick } = useModalFocus(() => props.modelValue, dlg, close)
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="modelValue" class="scrim" data-modal-layer :style="{ zIndex: zIndex(0) }" @click.self="onScrimClick" />
    </Transition>
    <div class="layer" data-modal-layer :class="{ on: modelValue }" :style="{ zIndex: zIndex(1) }">
      <Transition name="pop" appear @enter="onEnter">
        <div
          v-if="modelValue"
          ref="dlg"
          class="glass dlg"
          :class="[`s-${size}`, { floating }]"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
          :aria-label="title"
          :aria-describedby="describedby"
          @keydown="onKeydown"
          :style="{ transformOrigin: origin, translate: offset ? `${offset.x}px ${offset.y}px` : undefined }"
        >
          <div class="dh" :class="{ grab: floating }" @pointerdown="emit('grab', $event)">
            <h3>{{ title }}</h3>
            <NebulaDropdown v-if="floating" class="dh-menu" icon="more" align="right" :items="menuItems()" :title="i18n.t('nebula.window.menu', { title })" />
            <NebulaButton icon="close" variant="bordered" size="sm" :label="i18n.t('nebula.window.close')" @click="close" />
          </div>
          <div class="db"><slot /></div>
          <div v-if="$slots.footer" class="df slot-buttons"><slot name="footer" /></div>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<style scoped src="../../styles/slot-buttons.css"></style>

<style scoped src="../../styles/scrim.css"></style>

<style scoped>
.layer {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  place-items: center;
  padding: var(--sp-4);
  pointer-events: none;
}
.dlg {
  pointer-events: auto;
  outline: 0;
  max-width: 100%;
  max-height: calc(100vh - var(--sp-7));
  overflow-wrap: anywhere;
  display: flex;
  flex-direction: column;
  border-radius: var(--r-card);
  background: var(--glass-bg-strong);
  box-shadow: var(--modal-shadow), var(--glass-edge);
}
.s-sm {
  width: var(--window-w-sm);
}
.s-md {
  width: var(--window-w-md);
}
.s-lg {
  width: var(--window-w-lg);
}
.dlg.floating {
  resize: both;
  overflow: hidden;
  min-width: min(var(--window-min-w), 100%);
  min-height: min(var(--window-min-h), calc(100vh - var(--sp-7)));
  max-width: min(96vw, 100%);
}
.dh {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  padding: var(--sp-5) var(--sp-5) var(--sp-3) var(--pad-window);
}
.dh.grab {
  cursor: grab;
  touch-action: none;
}
.dh.grab:active {
  cursor: grabbing;
}
.dh h3 {
  flex: 1;
  min-width: 0;
  max-height: calc(var(--fs-xl) * 4.5);
  overflow-y: auto;
  font-size: var(--fs-xl);
}
.db {
  padding: var(--sp-2) var(--pad-window) var(--sp-6);
  overflow: auto;
  flex: 1;
}
.df {
  display: flex;
  justify-content: flex-end;
  gap: var(--sp-3);
  padding: var(--sp-4) var(--pad-window) var(--sp-6);
  flex-wrap: wrap;
}
@media (max-width: 720px) {
  .dlg {
    width: 100%;
  }
  .dh {
    padding-left: var(--sp-5);
  }
  .db,
  .df {
    padding-left: var(--sp-5);
    padding-right: var(--sp-5);
  }
  .dlg.floating {
    min-width: 0;
  }
}
</style>
