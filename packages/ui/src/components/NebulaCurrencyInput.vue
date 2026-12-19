<script setup lang="ts">
import { computed, useId } from 'vue'
import FieldShell from './internal/FieldShell.vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'
import { useNumericEditor } from '../utils/useNumericField'

const props = withDefaults(
  defineProps<{
    label: string
    modelValue?: number | null
    currency?: string
    region?: string
    allowNegative?: boolean
    min?: number
    max?: number
    disabled?: boolean
    readonly?: boolean
    error?: string
    hint?: string
  }>(),
  { modelValue: null, allowNegative: true },
)
const emit = defineEmits<{ 'update:modelValue': [v: number | null] }>()

const i18n = useI18n()
const inputId = useId()
const describeId = useId()

const editable = computed(() => !props.disabled && !props.readonly)
const editor = useNumericEditor(
  () => ({ kind: 'currency', min: props.min, max: props.max, step: 1, region: props.region, currency: props.currency, allowNegative: props.allowNegative }),
  () => props.modelValue,
  (value) => emit('update:modelValue', value),
  { i18n, describeId, error: () => props.error, hint: () => props.hint, editable: () => editable.value },
)
</script>

<template>
  <FieldShell
    prefix="ci"
    small
    :label="label"
    :label-for="inputId"
    :disabled="disabled"
    :invalid="editor.messageText.value !== ''"
    :message-id="describeId"
    :error="editor.messageText.value"
    :hint="hint"
  >
    <input
      :id="inputId"
      class="n-field-input ci-input n-num"
      type="text"
      inputmode="decimal"
      autocomplete="off"
      :value="editor.text.value"
      role="spinbutton"
      :disabled="disabled"
      :readonly="readonly"
      :aria-readonly="readonly ? 'true' : undefined"
      v-bind="editor.aria.value"
      @focus="editor.onFocus"
      @input="editor.onInputEvent"
      @blur="editor.onBlur"
      @keydown="editor.onKeydown"
    />
  </FieldShell>
</template>
