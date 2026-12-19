<script setup lang="ts">
import { computed, useId } from 'vue'
import FieldShell from './internal/FieldShell.vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'
import { formatNumber, getPercentAffix } from '../utils/region'
import { useNumericEditor } from '../utils/useNumericField'

const props = withDefaults(
  defineProps<{
    label: string
    modelValue?: number | null
    min?: number
    max?: number
    step?: number
    precision?: number
    region?: string
    disabled?: boolean
    readonly?: boolean
    error?: string
    hint?: string
  }>(),
  { modelValue: null, min: 0, max: 100, step: 1 },
)
const emit = defineEmits<{ 'update:modelValue': [v: number | null] }>()

const MAX_BOUND_DIGITS = 10

const i18n = useI18n()
const inputId = useId()
const describeId = useId()
const suffixId = useId()

const editable = computed(() => !props.disabled && !props.readonly)
const affix = computed(() => getPercentAffix(props.region))
const formatBound = (bound: number): string =>
  formatNumber(bound / 100, { style: 'percent', maximumFractionDigits: props.precision ?? MAX_BOUND_DIGITS }, { region: props.region })
const editor = useNumericEditor(
  () => ({ kind: 'percent', min: props.min, max: props.max, step: props.step, precision: props.precision, region: props.region }),
  () => props.modelValue,
  (value) => emit('update:modelValue', value),
  { i18n, describeId, extraDescribe: suffixId, error: () => props.error, hint: () => props.hint, editable: () => editable.value, formatBound },
)
</script>

<template>
  <FieldShell
    prefix="pi"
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
      class="n-field-input pi-input n-num"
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
    <span :id="suffixId" class="pi-suffix" :class="{ 'is-leading': affix.leading }">{{ affix.symbol }}</span>
  </FieldShell>
</template>

<style scoped>
.pi-suffix.is-leading {
  order: -1;
}
.pi-suffix {
  flex: none;
  font-size: var(--fs-md);
  font-weight: var(--fw-strong);
  color: var(--text-2);
}
.n-field.is-disabled .pi-suffix {
  color: var(--text-3);
}
</style>
