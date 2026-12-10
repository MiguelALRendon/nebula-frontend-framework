<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import NIcon from './NIcon.vue'
import TagChip from './internal/TagChip.vue'
import { useI18n } from '../utils/i18n'

export interface TagRejection { tag: string; reason: string }

const BUILT_IN = ['empty', 'too-long', 'duplicate', 'max']
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
const lengthOf = (text: string): number => [...graphemes.segment(text)].length

const props = withDefaults(defineProps<{
  modelValue?: string[]
  validate?: (tag: string) => string | null
  max?: number
  maxLength?: number
  allowDuplicates?: boolean
  separators?: string[]
  label: string
  placeholder?: string
  hint?: string
  disabled?: boolean
}>(), { modelValue: () => [], allowDuplicates: false, separators: () => [',', ';', '\n'] })
const emit = defineEmits<{ 'update:modelValue': [v: string[]]; invalid: [rejection: TagRejection] }>()

const i18n = useI18n()
const id = useId()
const input = ref<HTMLInputElement | null>(null)
const text = ref('')
const reason = ref<string | null>(null)
const announcement = ref('')

const message = computed(() => (reason.value === null ? '' : i18n.t(BUILT_IN.includes(reason.value) ? `nebula.tagInput.${reason.value}` : reason.value, { maxLength: props.maxLength ?? 0, max: props.max ?? 0 })))
const describedBy = computed(() => (reason.value !== null || props.hint ? `${id}-note` : undefined))

function check(tag: string, current: string[]): string | null {
  if (tag === '') return 'empty'
  if (props.maxLength !== undefined && lengthOf(tag) > props.maxLength) return 'too-long'
  if (!props.allowDuplicates && current.includes(tag)) return 'duplicate'
  if (props.max !== undefined && current.length >= props.max) return 'max'
  return props.validate?.(tag) ?? null
}

function admit(tags: string[]): string[] {
  const accepted = [...props.modelValue]
  let last: string | null = null
  for (const tag of tags) {
    const found = check(tag, accepted)
    if (found === 'empty') continue
    if (found === null) {
      accepted.push(tag)
    } else {
      last = found
      emit('invalid', { tag, reason: found })
    }
  }
  reason.value = last
  const added = accepted.slice(props.modelValue.length)
  if (added.length > 0) {
    announcement.value = i18n.t('nebula.tagInput.added', { tags: added.join(', ') })
    emit('update:modelValue', accepted)
  }
  return accepted
}

const splitter = computed(() => {
  const parts = props.separators.filter((separator) => separator !== '').map((separator) => separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  return parts.length > 0 ? new RegExp(parts.join('|')) : null
})

function onKeydown(event: KeyboardEvent): void {
  if (event.isComposing) return
  const field = event.target as HTMLInputElement
  if (event.key === 'Enter') {
    event.preventDefault()
    const tag = field.value.trim()
    if (tag === '') return
    const before = props.modelValue.length
    const accepted = admit([tag])
    if (accepted.length > before) text.value = ''
  } else if (event.key === 'Backspace' && field.value === '' && props.modelValue.length > 0) {
    event.preventDefault()
    drop(props.modelValue.length - 1)
  }
}

function onPaste(event: ClipboardEvent): void {
  const raw = event.clipboardData?.getData('text') ?? ''
  const pattern = splitter.value
  if (!pattern || !pattern.test(raw)) return
  event.preventDefault()
  admit(raw.split(pattern).map((tag) => tag.trim()))
}

function onInput(event: Event): void {
  text.value = (event.target as HTMLInputElement).value
  reason.value = null
}

function drop(index: number): void {
  reason.value = null
  announcement.value = i18n.t('nebula.tagInput.removed', { tag: props.modelValue[index] })
  emit('update:modelValue', props.modelValue.filter((_, position) => position !== index))
}

function remove(index: number): void {
  if (props.disabled) return
  drop(index)
  input.value?.focus()
}
</script>

<template>
  <div class="tg" :class="{ 'is-disabled': disabled, 'is-error': reason !== null }">
    <div class="n-field-head tg-head">
      <label class="n-field-label tg-label" :for="id">{{ label }}</label>
      <span v-if="max !== undefined" class="n-field-count tg-count n-num">{{ i18n.t('nebula.tagInput.count', { n: modelValue.length, max }) }}</span>
    </div>
    <div class="tg-field" @click="input?.focus()">
      <ul v-if="modelValue.length > 0" class="n-field-tags tg-tags">
        <TagChip
          v-for="(tag, index) in modelValue"
          :key="`${index}-${tag}`"
          :label="tag"
          :remove-label="i18n.t('nebula.tagInput.remove', { tag })"
          :disabled="disabled"
          @remove="remove(index)"
        />
      </ul>
      <input
        :id="id"
        ref="input"
        class="tg-input"
        type="text"
        autocomplete="off"
        :aria-invalid="reason !== null ? true : undefined"
        :aria-describedby="describedBy"
        :value="text"
        :placeholder="modelValue.length === 0 ? placeholder : undefined"
        :disabled="disabled"
        @input="onInput"
        @keydown="onKeydown"
        @paste="onPaste"
      />
    </div>
    <p v-if="reason !== null" :id="`${id}-note`" class="n-field-note tg-note is-error" role="status" aria-live="polite">
      <NIcon name="warning" :size="16" />
      <span>{{ message }}</span>
    </p>
    <p v-else-if="hint" :id="`${id}-note`" class="n-field-note tg-note">{{ hint }}</p>
    <span class="sr-only tg-live" aria-live="polite" aria-atomic="true">{{ announcement }}</span>
  </div>
</template>

<style src="../styles/field-listbox.css"></style>

<style scoped>
.tg { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.tg-field { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); min-height: var(--h-control); padding: var(--sp-1) var(--sp-3) var(--sp-1) var(--sp-4); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--inset), var(--ring-primary); cursor: text; }
.tg-field:has(.tg-input:focus-visible), .tg-field:has(.tag-chip-remove:focus-visible) { outline: var(--focus-w) solid var(--focus); outline-offset: var(--focus-off); }
.tg.is-error .tg-field { box-shadow: var(--inset), var(--ring-error); }
.tg-input { flex: 1; min-width: 6rem; height: calc(var(--h-control) - var(--sp-2)); border: 0; outline: 0; background: transparent; font-size: var(--fs-md); color: var(--text); appearance: none; }
.tg-input::placeholder { color: var(--text-2); }
.tg-input:disabled { cursor: not-allowed; }
.tg.is-disabled .tg-label, .tg.is-disabled .tg-count { color: var(--text-3); }
.tg.is-disabled .tg-field { cursor: not-allowed; box-shadow: var(--inset); }
.tg.is-disabled .tg-input { opacity: var(--op-disabled); }
</style>
