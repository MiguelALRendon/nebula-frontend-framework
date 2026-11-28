<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { lastPointer } from '../utils/pointer'
import NButton from './NButton.vue'

/* Nivel 4. Escala desde el punto de interacción; el fondo se desenfoca (§10.10). */
const props = withDefaults(defineProps<{ modelValue: boolean; title: string; width?: number; floating?: boolean }>(), { width: 560 })
const emit = defineEmits<{ 'update:modelValue': [v: boolean] }>()
const dlg = ref<HTMLElement>()
const origin = ref('50% 50%')
const offset = ref({ x: 0, y: 0 })
let prevFocus: HTMLElement | null = null

watch(() => props.modelValue, (o) => {
  if (o) { prevFocus = document.activeElement as HTMLElement; offset.value = { x: 0, y: 0 }; document.addEventListener('keydown', onKey, true) }
  else document.removeEventListener('keydown', onKey, true)
})
function onEnter(el: Element) {
  const d = el as HTMLElement
  const left = (window.innerWidth - d.offsetWidth) / 2, top = (window.innerHeight - d.offsetHeight) / 2
  origin.value = `${lastPointer.x - left}px ${lastPointer.y - top}px`
  d.style.transformOrigin = origin.value
}
async function afterEnter() { await nextTick(); (dlg.value?.querySelector('[data-autofocus]') as HTMLElement ?? dlg.value?.querySelector('input,button,textarea'))?.focus() }
function close() { emit('update:modelValue', false); prevFocus?.focus?.() }
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') { close(); e.stopPropagation(); return }
  if (e.key !== 'Tab' || !dlg.value) return
  const f = [...dlg.value.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),textarea,select,[tabindex]:not([tabindex="-1"])')].filter((x) => x.offsetParent !== null)
  if (!f.length) return
  const first = f[0], last = f[f.length - 1]
  if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault() }
  else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault() }
}
// Ventana flotante: arrastrable por su cabecera (§9.5)
function drag(e: PointerEvent) {
  if (!props.floating || (e.target as HTMLElement).closest('button')) return
  const sx = e.clientX - offset.value.x, sy = e.clientY - offset.value.y
  const move = (m: PointerEvent) => { offset.value = { x: m.clientX - sx, y: m.clientY - sy } }
  const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
}
onBeforeUnmount(() => document.removeEventListener('keydown', onKey, true))
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="modelValue" class="scrim" @click.self="close" />
    </Transition>
    <div v-if="modelValue || true" class="layer" :class="{ on: modelValue }">
      <Transition name="pop" @enter="onEnter" @after-enter="afterEnter">
        <div v-if="modelValue" ref="dlg" class="glass dlg" :class="{ floating }" role="dialog" aria-modal="true" :aria-label="title"
          :style="{ width: width + 'px', transformOrigin: origin, translate: `${offset.x}px ${offset.y}px`, boxShadow: 'var(--modal-shadow), var(--glass-edge)' }">
          <header class="dh" :class="{ grab: floating }" @pointerdown="drag">
            <h3>{{ title }}</h3>
            <NButton icon="close" variant="bordered" size="sm" label="Cerrar ventana" @click="close" />
          </header>
          <div class="db"><slot /></div>
          <footer v-if="$slots.footer" class="df"><slot name="footer" /></footer>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<style scoped>
.scrim { position: fixed; inset: 0; z-index: 1100; background: var(--scrim); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
.layer { position: fixed; inset: 0; z-index: 1101; display: grid; place-items: center; padding: var(--sp-4); pointer-events: none; }
.dlg { pointer-events: auto; max-width: 100%; max-height: calc(100vh - 32px); display: flex; flex-direction: column; border-radius: var(--r-card); background: var(--glass-bg-strong); }
.dlg.floating { resize: both; overflow: hidden; min-width: 360px; min-height: 320px; max-width: 96vw; }
.dh { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-3); padding: var(--sp-5) var(--sp-5) var(--sp-3) var(--sp-7); }
.dh.grab { cursor: grab; touch-action: none; } .dh.grab:active { cursor: grabbing; }
.dh h3 { font-size: var(--fs-xl); }
.db { padding: var(--sp-2) var(--sp-7) var(--sp-6); overflow: auto; flex: 1; }
.df { display: flex; justify-content: flex-end; gap: var(--sp-3); padding: var(--sp-4) var(--sp-7) var(--sp-6); flex-wrap: wrap; }
@media (max-width: 640px) { .dlg { width: 100% !important; } .dh { padding-left: var(--sp-5); } .db, .df { padding-left: var(--sp-5); padding-right: var(--sp-5); } .dlg.floating { min-width: 0; } }
</style>
