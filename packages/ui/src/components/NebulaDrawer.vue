<script setup lang="ts">
import { computed, ref, toRef } from 'vue'
import NebulaButton from './NebulaButton.vue'
import { useI18n } from '../utils/i18n'
import { useOverlay } from '../utils/useOverlay'

const props = defineProps<{ modelValue: boolean; side?: 'left' | 'right'; title?: string; width?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean]; close: [] }>()

const i18n = useI18n()
const panel = ref<HTMLElement | null>(null)
const open = toRef(props, 'modelValue')
const edge = computed(() => (props.side === 'left' ? 'left' : 'right'))
const overlay = useOverlay(open, panel, close)

function close(): void {
  emit('update:modelValue', false)
  emit('close')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade" appear>
      <div v-if="modelValue" class="scrim drawer-scrim" data-modal-layer :style="{ zIndex: overlay.zIndex(0) }" @click="overlay.onScrimClick" />
    </Transition>
    <div class="drawer-layer" data-modal-layer :style="{ zIndex: overlay.zIndex(1) }">
      <Transition :name="`slide-${edge}`" appear>
        <aside
          v-if="modelValue"
          ref="panel"
          class="glass drawer"
          :class="`side-${edge}`"
          role="dialog"
          aria-modal="true"
          :aria-label="title || i18n.t('nebula.drawer.label')"
          :style="{ width }"
        >
          <div class="drawer-head">
            <div class="drawer-heading">
              <slot name="header"
                ><h3 v-if="title">{{ title }}</h3></slot
              >
            </div>
            <NebulaButton class="drawer-close" icon="close" variant="bordered" size="sm" :label="i18n.t('nebula.drawer.close')" @click="close" />
          </div>
          <div class="drawer-body" tabindex="0"><slot /></div>
          <div v-if="$slots.footer" class="drawer-foot slot-buttons"><slot name="footer" /></div>
        </aside>
      </Transition>
    </div>
  </Teleport>
</template>

<style scoped src="../styles/slot-buttons.css"></style>

<style scoped src="../styles/scrim.css"></style>

<style scoped>
.drawer-layer {
  position: fixed;
  inset: 0;
  overflow: clip;
  pointer-events: none;
}
.drawer {
  position: absolute;
  inset-block: 0;
  display: flex;
  flex-direction: column;
  width: var(--window-w-sm);
  max-width: 100%;
  overflow-wrap: anywhere;
  background: var(--glass-bg-strong);
  box-shadow: var(--modal-shadow), var(--glass-edge);
  color: var(--text);
  pointer-events: auto;
}
.side-left {
  left: 0;
  border-radius: 0 var(--r-card) var(--r-card) 0;
}
.side-right {
  right: 0;
  border-radius: var(--r-card) 0 0 var(--r-card);
}
.drawer-head {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-5) var(--sp-5) var(--sp-3) var(--sp-6);
}
.drawer-heading {
  flex: 1;
  min-width: 0;
  max-height: calc(var(--fs-xl) * 4.5);
  overflow-y: auto;
}
.drawer-heading h3 {
  font-size: var(--fs-xl);
}
.drawer-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: var(--sp-2) var(--sp-6) var(--sp-5);
}
.drawer-body:focus-visible {
  outline-offset: calc(var(--focus-w) * -1);
}
.drawer-foot {
  display: flex;
  justify-content: flex-end;
  gap: var(--sp-3);
  padding: var(--sp-4) var(--sp-6) var(--sp-5);
}
.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: transform var(--dur) var(--ease-out);
}
.slide-left-enter-from,
.slide-left-leave-to {
  transform: translateX(-100%);
}
.slide-right-enter-from,
.slide-right-leave-to {
  transform: translateX(100%);
}
</style>
