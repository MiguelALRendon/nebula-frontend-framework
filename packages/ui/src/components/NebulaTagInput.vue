<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import FieldShell from './internal/FieldShell.vue'
import NebulaIcon from './NebulaIcon.vue'
import TagChip from './internal/TagChip.vue'
import { useI18n } from '../utils/i18n'
import { caselessKey } from '../utils/textFilter'

export interface TagRejection {
  tag: string
  reason: string
}

const BUILT_IN = ['empty', 'too-long', 'duplicate', 'max']
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
const lengthOf = (text: string): number => [...graphemes.segment(text)].length

const props = withDefaults(
  defineProps<{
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
  }>(),
  { modelValue: () => [], allowDuplicates: false, separators: () => [',', ';', '\n'] },
)
const emit = defineEmits<{ 'update:modelValue': [v: string[]]; invalid: [rejection: TagRejection] }>()

const i18n = useI18n()
const id = useId()
const input = ref<HTMLInputElement | null>(null)
const text = ref('')
const reason = ref<string | null>(null)
const announcement = ref('')

const message = computed(() =>
  reason.value === null
    ? ''
    : i18n.t(BUILT_IN.includes(reason.value) ? `nebula.tagInput.${reason.value}` : reason.value, { maxLength: props.maxLength ?? 0, max: props.max ?? 0 }),
)
const describedBy = computed(() => (reason.value !== null || props.hint ? `${id}-note` : undefined))

function repeated(tag: string, current: string[]): boolean {
  const key = caselessKey(tag, i18n.locale)
  return current.some((other) => caselessKey(other, i18n.locale) === key)
}

function check(tag: string, current: string[]): string | null {
  if (tag === '') return 'empty'
  if (props.maxLength !== undefined && lengthOf(tag) > props.maxLength) return 'too-long'
  if (!props.allowDuplicates && repeated(tag, current)) return 'duplicate'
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
  emit(
    'update:modelValue',
    props.modelValue.filter((_, position) => position !== index),
  )
}

function remove(index: number): void {
  if (props.disabled) return
  drop(index)
  input.value?.focus()
}
</script>

<template>
  <FieldShell
    prefix="tg"
    :label="label"
    :label-for="id"
    :count="max !== undefined ? i18n.t('nebula.tagInput.count', { n: modelValue.length, max }) : undefined"
    :disabled="disabled"
    :invalid="reason !== null"
    :message-id="`${id}-note`"
    :error="message"
    error-icon="warning"
    error-role="status"
    :hint="hint"
    @box-click="input?.focus()"
  >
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
      class="n-field-input tg-input"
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
    <template #after>
      <span class="sr-only tg-live" aria-live="polite" aria-atomic="true">{{ announcement }}</span>
    </template>
  </FieldShell>
</template>

<style src="../styles/field-listbox.css"></style>

<style scoped>
.n-field :deep(.tg-field) {
  flex-wrap: wrap;
  padding: var(--sp-1) var(--sp-3) var(--sp-1) var(--sp-4);
  cursor: text;
}
.n-field.is-disabled :deep(.tg-field) {
  opacity: 1;
  cursor: not-allowed;
  box-shadow: var(--inset);
}
.n-field :deep(.tg-field:has(.tag-chip-remove:focus-visible)) {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
.tg-input {
  min-width: 6rem;
  height: calc(var(--h-control) - var(--sp-2));
}
.tg.is-disabled .tg-input {
  opacity: var(--op-disabled);
}
</style>
