<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import FieldShell from './internal/FieldShell.vue'
import NIcon from './NIcon.vue'
import { useI18n } from '../utils/i18n'
import { shouldFocusSearch } from '../utils/searchShortcut'

const props = withDefaults(
  defineProps<{
    label: string
    modelValue?: string
    placeholder?: string
    debounce?: number
    shortcut?: string
    disabled?: boolean
  }>(),
  { modelValue: '', debounce: 300, shortcut: '/' },
)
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
  <FieldShell prefix="si" :disabled="disabled" role="search" :aria-label="label">
    <NIcon name="search" :size="18" class="si-lead" />
    <input
      :id="inputId"
      ref="input"
      class="n-field-input si-input"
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
    <button
      v-if="modelValue !== ''"
      class="n-field-action si-clear"
      type="button"
      :aria-label="i18n.t('nebula.searchinput.clear')"
      :disabled="disabled"
      @click="clear"
    >
      <NIcon name="close" :size="16" />
    </button>
    <kbd v-else-if="shortcut && !disabled" class="si-key" :title="i18n.t('nebula.searchinput.shortcut', { key: shortcut })">{{ shortcut }}</kbd>
  </FieldShell>
</template>

<style scoped>
.n-field :deep(.si-field) {
  padding: 0 var(--sp-2) 0 var(--sp-4);
}
.si-lead {
  flex: none;
  color: var(--text-2);
}
.si-input::-webkit-search-cancel-button {
  appearance: none;
}
.si-key {
  flex: none;
  display: inline-grid;
  place-items: center;
  min-width: var(--tap);
  min-height: var(--tap);
  padding: 0 var(--sp-2);
  margin-right: var(--sp-2);
  border-radius: var(--r-sm);
  background: var(--surface);
  box-shadow: var(--elev-1);
  font-family: var(--font-mono);
  font-size: var(--fs-sm);
  color: var(--text);
}
</style>
