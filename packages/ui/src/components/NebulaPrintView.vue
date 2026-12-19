<script lang="ts">
let owner: symbol | null = null
</script>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from 'vue'
import NebulaButton from './NebulaButton.vue'
import { useI18n } from '../utils/i18n'

const props = withDefaults(defineProps<{ documentTitle?: string; showButton?: boolean }>(), { showButton: true })
const emit = defineEmits<{ 'before-print': []; 'after-print': [] }>()

const i18n = useI18n()
const printing = ref(false)
const token = Symbol('print')
const FALLBACK_MS = 1000
let restore: (() => void) | undefined
let fallback: ReturnType<typeof setTimeout> | undefined

function finish(announce: boolean) {
  if (!restore) return
  window.removeEventListener('afterprint', onAfterPrint)
  window.removeEventListener('focus', onFocus)
  clearTimeout(fallback)
  restore()
  restore = undefined
  owner = null
  printing.value = false
  if (announce) emit('after-print')
}

const isPrinting = (): boolean => restore !== undefined

function onAfterPrint() {
  finish(true)
}

function onFocus() {
  finish(true)
}

function armFallback() {
  fallback = setTimeout(() => {
    if (document.hasFocus()) finish(true)
    else window.addEventListener('focus', onFocus, { once: true })
  }, FALLBACK_MS)
}

function mark() {
  const root = document.documentElement
  const previous = { title: document.title, theme: root.getAttribute('data-theme') }
  root.setAttribute('data-nebula-printing', '')
  root.setAttribute('data-theme', 'light')
  if (typeof props.documentTitle === 'string' && props.documentTitle !== '') document.title = props.documentTitle
  return () => {
    root.removeAttribute('data-nebula-printing')
    if (previous.theme === null) root.removeAttribute('data-theme')
    else root.setAttribute('data-theme', previous.theme)
    document.title = previous.title
  }
}

async function print(): Promise<void> {
  if (owner !== null) return
  owner = token
  printing.value = true
  emit('before-print')
  restore = mark()
  window.addEventListener('afterprint', onAfterPrint)
  try {
    await nextTick()
    window.print()
    if (isPrinting()) armFallback()
  } catch (error) {
    finish(false)
    throw error
  }
}

async function printFromButton() {
  try {
    await print()
  } catch (error) {
    console.warn(i18n.t('nebula.printview.error'), error)
  }
}

onBeforeUnmount(() => finish(false))
</script>

<template>
  <div class="print-view">
    <div class="print-actions">
      <slot name="actions" :print="print" :printing="printing">
        <NebulaButton v-if="showButton" icon="printer" :loading="printing" @click="printFromButton">{{ i18n.t('nebula.printview.print') }}</NebulaButton>
      </slot>
    </div>
    <div class="print-content" :data-nebula-print-target="printing ? '' : undefined"><slot /></div>
  </div>
</template>

<style scoped>
.print-view {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  min-width: 0;
}
.print-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
}
.print-actions:empty {
  display: none;
}
.print-content {
  min-width: 0;
  overflow-wrap: anywhere;
}
</style>

<style>
@media print {
  @page {
    margin: 15mm;
  }
  html[data-nebula-printing] body *:not([data-nebula-print-target], [data-nebula-print-target] *, :has([data-nebula-print-target])) {
    display: none !important;
  }
  html[data-nebula-printing],
  html[data-nebula-printing] body,
  html[data-nebula-printing] body :has([data-nebula-print-target]) {
    display: block !important;
    position: static !important;
    overflow: visible !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    transform: none !important;
    contain: none !important;
  }
  html[data-nebula-printing] body {
    background: var(--bg);
    color: var(--text);
  }
  html[data-nebula-printing] [data-nebula-print-target] {
    overflow: visible !important;
    max-height: none !important;
    color: var(--text);
  }
}
</style>
