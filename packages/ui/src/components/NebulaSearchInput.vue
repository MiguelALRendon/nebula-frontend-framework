<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import NIcon from './NIcon.vue'
import { useI18n } from '../utils/i18n'
import { shouldFocusSearch } from '../utils/searchShortcut'

const props = withDefaults(defineProps<{
  label: string
  modelValue?: string
  placeholder?: string
  debounce?: number
  shortcut?: string
  disabled?: boolean
}>(), { modelValue: '', debounce: 300, shortcut: '/' })
const emit = defineEmits<{ 'update:modelValue': [v: string]; search: [v: string]; clear: [] }>()

const i18n = useI18n()
const inputId = useId()
const input = ref<HTMLInputElement | null>(null)
let timer: ReturnType<typeof setTimeout> | undefined

function cancel(): void {
  if (timer !== undefined) clearTimeout(timer)
  timer = undefined
}

function schedule(value: string): void {
  cancel()
  if (!(props.debounce > 0)) {
    emit('search', value)
    return
  }
  timer = setTimeout(() => {
    timer = undefined
    emit('search', value)
  }, props.debounce)
}

function onInput(event: Event): void {
  const value = (event.target as HTMLInputElement).value
  emit('update:modelValue', value)
  schedule(value)
}

function clear(): void {
  cancel()
  emit('update:modelValue', '')
  emit('clear')
  emit('search', '')
  input.value?.focus()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter') {
    cancel()
    emit('search', (event.target as HTMLInputElement).value)
  } else if (event.key === 'Escape' && props.modelValue !== '') {
    event.preventDefault()
    clear()
  }
}

function onShortcut(event: KeyboardEvent): void {
  if (props.disabled || !shouldFocusSearch(event, props.shortcut)) return
  event.preventDefault()
  input.value?.focus()
}

onMounted(() => document.addEventListener('keydown', onShortcut))
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onShortcut)
  cancel()
})
</script>

<template>
  <div class="si" :class="{ 'is-disabled': disabled }" role="search" :aria-label="label">
    <div class="si-field">
      <NIcon name="search" :size="18" class="si-lead" />
      <input
        :id="inputId"
        ref="input"
        class="si-input"
        type="search"
        autocomplete="off"
        :value="modelValue"
        :placeholder="placeholder ?? i18n.t('nebula.searchinput.placeholder')"
        :disabled="disabled"
        :aria-label="label"
        :aria-keyshortcuts="shortcut || undefined"
        @input="onInput"
        @keydown="onKeydown"
      />
      <button v-if="modelValue !== ''" class="si-clear" type="button" :aria-label="i18n.t('nebula.searchinput.clear')" :disabled="disabled" @click="clear">
        <NIcon name="close" :size="16" />
      </button>
      <kbd v-else-if="shortcut && !disabled" class="si-key" :title="i18n.t('nebula.searchinput.shortcut', { key: shortcut })">{{ shortcut }}</kbd>
    </div>
  </div>
</template>

<style scoped>
.si { min-width: 0; }
.si-field { display: flex; align-items: center; gap: var(--sp-2); min-height: var(--h-control); padding: 0 var(--sp-2) 0 var(--sp-4); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--inset), var(--ring-primary); }
.si-field:has(.si-input:focus-visible) { outline: var(--focus-w) solid var(--focus); outline-offset: var(--focus-off); }
.si-lead { flex: none; color: var(--text-2); }
.si-input { flex: 1; min-width: 0; height: calc(var(--h-control) - var(--sp-1)); border: 0; outline: 0; background: transparent; font-size: var(--fs-md); color: var(--text); appearance: none; }
.si-input::-webkit-search-cancel-button { appearance: none; }
.si-input::placeholder { color: var(--text-2); }
.si-input:disabled { cursor: not-allowed; }
.si-clear { flex: none; display: inline-grid; place-items: center; min-width: var(--tap); min-height: var(--tap); width: calc(var(--h-control) - var(--sp-2)); height: calc(var(--h-control) - var(--sp-2)); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--elev-2), var(--ring-primary); color: var(--text); transition: box-shadow var(--dur), transform var(--dur-spring) var(--ease-spring); }
.si-clear:hover:not(:disabled) { box-shadow: var(--elev-2-hover), var(--ring-primary); }
.si-clear:active:not(:disabled) { box-shadow: var(--inset), var(--ring-primary); transform: scale(var(--press-scale)); }
.si-clear:disabled { opacity: var(--op-disabled); cursor: not-allowed; }
.si-key { flex: none; display: inline-grid; place-items: center; min-width: var(--tap); min-height: var(--tap); padding: 0 var(--sp-2); margin-right: var(--sp-2); border-radius: var(--r-sm); background: var(--surface); box-shadow: var(--elev-1); font-family: var(--font-mono); font-size: var(--fs-sm); color: var(--text); }
.si.is-disabled .si-field { opacity: var(--op-disabled); cursor: not-allowed; }
</style>
