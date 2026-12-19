<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, type InputHTMLAttributes } from 'vue'
import FieldShell from './internal/FieldShell.vue'
import NebulaIcon from './NebulaIcon.vue'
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
    id?: string
    inputAttrs?: InputHTMLAttributes
    hint?: string
  }>(),
  { modelValue: '', debounce: 300, shortcut: '/', id: undefined, inputAttrs: undefined, hint: undefined },
)
const emit = defineEmits<{ 'update:modelValue': [v: string]; search: [v: string]; submit: [v: string]; clear: [] }>()

const i18n = useI18n()
const autoId = useId()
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

function submit(value: string): void {
  cancel()
  emit('search', value)
  emit('submit', value)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter') {
    if (!event.isComposing) submit((event.target as HTMLInputElement).value)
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

defineExpose({ focus: () => input.value?.focus() })

onMounted(() => document.addEventListener('keydown', onShortcut))
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onShortcut)
  cancel()
})
</script>

<template>
  <FieldShell prefix="si" :disabled="disabled" role="search" :aria-label="label">
    <NebulaIcon name="search" :size="18" class="si-lead" />
    <input
      v-bind="inputAttrs"
      :id="id ?? autoId"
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
      <NebulaIcon name="close" :size="16" />
    </button>
    <kbd v-else-if="(hint || shortcut) && !disabled" class="si-key" :title="shortcut ? i18n.t('nebula.searchinput.shortcut', { key: shortcut }) : undefined">{{
      hint || shortcut
    }}</kbd>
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
