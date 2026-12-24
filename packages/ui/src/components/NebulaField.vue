<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import FieldShell from './internal/FieldShell.vue'
import NebulaIcon from './NebulaIcon.vue'
import type { IconName } from '../icons/index'
import { toneIcon } from '../utils/tones'
import { ICON_SIZE } from '../utils/iconSizes'
import { useI18n } from '../utils/i18n'

const props = withDefaults(
  defineProps<{
    modelValue?: string | number
    label?: string
    type?: 'text' | 'number' | 'email' | 'textarea' | 'search'
    placeholder?: string
    icon?: IconName
    required?: boolean
    disabled?: boolean
    error?: string
    success?: string
    hint?: string
    suffix?: string
    rows?: number
    min?: number
    max?: number
    mono?: boolean
    id?: string
    describedBy?: string
    invalid?: boolean
    autocomplete?: string
  }>(),
  { type: 'text', rows: 4 },
)
const i18n = useI18n()
const emit = defineEmits<{ 'update:modelValue': [v: string]; blur: []; focus: [] }>()

const generatedId = useId()
const controlId = computed(() => props.id ?? generatedId)
const focused = ref(false)
const filled = computed(() => String(props.modelValue ?? '') !== '')
const state = computed(() => (props.error || props.invalid ? 'error' : props.success ? 'success' : ''))
const sunk = computed(() => focused.value || filled.value)
const onInput = (e: Event) => emit('update:modelValue', (e.target as HTMLInputElement).value)
const onFocus = () => {
  focused.value = true
  emit('focus')
}
const onBlur = () => {
  focused.value = false
  emit('blur')
}
</script>

<template>
  <FieldShell
    prefix="field"
    :box="false"
    :label="label"
    label-class="label"
    :label-for="controlId"
    :required="required"
    :required-note="i18n.t('nebula.field.required')"
    :message-id="`${controlId}-m`"
    :error="error"
    :success="success"
    :hint="hint"
    small
    reserve-note
    error-icon="warning"
    error-icon-filled
    success-icon="check"
    :note-icon-size="ICON_SIZE.small"
    class="is-input"
    :class="[state && `is-${state}`, { sunk, disabled, focus: focused, ta: type === 'textarea' }]"
  >
    <div class="control">
      <NebulaIcon v-if="icon" :name="icon" :size="ICON_SIZE.field" class="lead" />
      <textarea
        v-if="type === 'textarea'"
        :id="controlId"
        :value="modelValue"
        :rows="rows"
        :placeholder="placeholder"
        :disabled="disabled"
        :required="required"
        :autocomplete="autocomplete"
        :aria-invalid="!!error || invalid || undefined"
        :aria-describedby="describedBy ?? `${controlId}-m`"
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
      />
      <input
        v-else
        :id="controlId"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :required="required"
        :autocomplete="autocomplete"
        :min="min"
        :max="max"
        :class="{ mono, 'n-num': type === 'number' }"
        :aria-invalid="!!error || invalid || undefined"
        :aria-describedby="describedBy ?? `${controlId}-m`"
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
      />
      <span v-if="suffix" class="suffix">{{ suffix }}</span>
      <NebulaIcon v-if="state === 'error'" :name="toneIcon.error" :size="ICON_SIZE.field" class="state-ic e" filled />
      <NebulaIcon v-else-if="state === 'success'" :name="toneIcon.success" :size="ICON_SIZE.field" class="state-ic s" filled />
    </div>
  </FieldShell>
</template>

<style scoped>
input,
textarea {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  outline: 0;
  height: var(--h-control);
  font-size: var(--fs-md);
  color: var(--text);
}
textarea {
  height: auto;
  resize: vertical;
  min-height: var(--h-textarea);
  line-height: 1.55;
  font-family: inherit;
}
input::placeholder,
textarea::placeholder {
  color: var(--text-3);
}
input:disabled,
textarea:disabled {
  cursor: not-allowed;
}
input.mono {
  font-family: var(--font-mono);
  font-size: var(--fs-sm);
}
.lead {
  color: var(--text-3);
}
.focus .lead {
  color: var(--link);
}
.suffix {
  color: var(--text-3);
  font-size: var(--fs-sm);
  font-weight: var(--fw-strong);
}
.state-ic.e {
  color: var(--error-ic);
}
.state-ic.s {
  color: var(--success-ic);
}
</style>
