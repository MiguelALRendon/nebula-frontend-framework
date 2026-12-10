<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import NIcon from './NIcon.vue'
import { useI18n } from '../utils/i18n'

const props = withDefaults(defineProps<{
  modelValue?: string
  length?: number
  inputType?: 'numeric' | 'alphanumeric'
  label: string
  error?: string | boolean
  disabled?: boolean
}>(), { modelValue: '', length: 6, inputType: 'numeric' })
const emit = defineEmits<{ 'update:modelValue': [v: string]; complete: [code: string] }>()

const i18n = useI18n()
const id = useId()
const group = ref<HTMLElement | null>(null)
let lastComplete = ''

const size = computed(() => Math.max(1, Math.floor(props.length)))
const pattern = computed(() => (props.inputType === 'numeric' ? /\d/ : /[\p{L}\p{N}]/u))
const valid = (text: string): string[] => [...text].filter((char) => pattern.value.test(char))
const code = computed(() => valid(props.modelValue).slice(0, size.value).join(''))
const cells = computed(() => Array.from({ length: size.value }, (_, index) => code.value[index] ?? ''))
const message = computed(() => (props.error === true ? i18n.t('nebula.otp.error') : typeof props.error === 'string' ? props.error : ''))

watch(code, (value) => {
  if (value.length < size.value) lastComplete = ''
})

function focusCell(index: number): void {
  void nextTick(() => group.value?.querySelector<HTMLInputElement>(`[data-cell="${Math.max(0, Math.min(size.value - 1, index))}"]`)?.focus())
}

function commit(next: string, focusAt: number): void {
  const value = next.slice(0, size.value)
  if (value !== code.value) emit('update:modelValue', value)
  if (value.length < size.value) lastComplete = ''
  else if (value !== lastComplete) {
    lastComplete = value
    emit('complete', value)
  }
  focusCell(focusAt)
}

function writeAt(index: number, chars: string[]): void {
  if (chars.length >= size.value) {
    commit(chars.join(''), size.value)
    return
  }
  const start = Math.min(index, code.value.length)
  const next = code.value.slice(0, start) + chars.join('') + code.value.slice(start + chars.length)
  commit(next, start + chars.length)
}

function onInput(event: Event, index: number): void {
  const field = event.target as HTMLInputElement
  const previous = cells.value[index]
  const chars = valid(field.value)
  field.value = previous
  if (chars.length === 0) return
  const appended = previous !== '' && chars.length === 2 && chars.includes(previous)
  writeAt(index, appended ? [chars[0] === previous ? chars[1] : chars[0]] : chars)
}

function onPaste(event: ClipboardEvent, index: number): void {
  event.preventDefault()
  const chars = valid(event.clipboardData?.getData('text') ?? '')
  if (chars.length > 0) writeAt(index, chars)
}

function onClick(index: number): void {
  if (index > code.value.length) focusCell(code.value.length)
}

function onKeydown(event: KeyboardEvent, index: number): void {
  if (event.key === 'Backspace') {
    event.preventDefault()
    if (cells.value[index] !== '') commit(code.value.slice(0, index) + code.value.slice(index + 1), index)
    else if (index > 0) commit(code.value.slice(0, index - 1) + code.value.slice(index), index - 1)
  } else if (event.key === 'Delete') {
    event.preventDefault()
    commit(code.value.slice(0, index) + code.value.slice(index + 1), index)
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    focusCell(index - 1)
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    focusCell(Math.min(index + 1, code.value.length))
  } else if (event.key === 'Home') {
    event.preventDefault()
    focusCell(0)
  } else if (event.key === 'End') {
    event.preventDefault()
    focusCell(code.value.length)
  }
}
</script>

<template>
  <div class="otp" :class="{ 'is-error': !!message, 'is-disabled': disabled }">
    <span :id="`${id}-label`" class="n-field-label otp-label">{{ label }}</span>
    <div ref="group" class="otp-cells" role="group" :aria-labelledby="`${id}-label`" :aria-describedby="message ? `${id}-note` : undefined">
      <span v-for="(cell, index) in cells" :key="index" class="otp-box">
        <input
        class="otp-cell n-num"
        type="text"
        :inputmode="inputType === 'numeric' ? 'numeric' : 'text'"
        :autocomplete="index === 0 ? 'one-time-code' : 'off'"
        :data-cell="index"
        :value="cell"
        :aria-label="i18n.t('nebula.otp.digit', { n: index + 1, m: size })"
        :aria-invalid="message ? true : undefined"
        :disabled="disabled"
        @input="onInput($event, index)"
        @paste="onPaste($event, index)"
        @click="onClick(index)"
        @keydown="onKeydown($event, index)"
        />
      </span>
    </div>
    <p v-if="message" :id="`${id}-note`" class="n-field-note otp-note is-error" role="alert">
      <NIcon name="warning" :size="16" />
      <span>{{ message }}</span>
    </p>
  </div>
</template>

<style src="../styles/field-listbox.css"></style>

<style scoped>
.otp { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.otp-cells { display: flex; flex-wrap: wrap; gap: var(--sp-2); padding-left: var(--sp-2); }
.otp-box { display: inline-grid; place-items: center; width: max(var(--tap), var(--h-control)); height: max(var(--tap), var(--h-control)); border-radius: var(--r-sm); background: var(--surface); box-shadow: var(--inset), var(--ring-primary); }
.otp-box:has(.otp-cell:focus-visible) { outline: var(--focus-w) solid var(--focus); outline-offset: var(--focus-off); }
.otp-cell { width: calc(100% - var(--sp-4)); height: calc(100% - var(--sp-4)); padding: 0; border: 0; outline: 0; background: transparent; font-size: var(--fs-lg); font-weight: var(--fw-strong); color: var(--text); text-align: center; caret-color: var(--link); }
.otp.is-error .otp-box { box-shadow: var(--inset), var(--ring-error); }
.otp.is-disabled .otp-label { color: var(--text-3); }
.otp.is-disabled .otp-box { opacity: var(--op-disabled); }
.otp.is-disabled .otp-cell { cursor: not-allowed; }
</style>
