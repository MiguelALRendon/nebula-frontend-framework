<script setup lang="ts">
import { computed, useId } from 'vue'
import NIcon from './NIcon.vue'
import { useI18n } from '../utils/i18n'
import { useNumericEditor } from '../utils/useNumericField'

const props = withDefaults(defineProps<{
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
}>(), { modelValue: null, min: 0, max: 100, step: 1 })
const emit = defineEmits<{ 'update:modelValue': [v: number | null] }>()

const i18n = useI18n()
const inputId = useId()
const describeId = useId()
const suffixId = useId()

const editable = computed(() => !props.disabled && !props.readonly)
const formatBoundNumber = (bound: number): string => editor.field.format(bound)
const editor = useNumericEditor(
  () => ({ kind: 'percent', min: props.min, max: props.max, step: props.step, precision: props.precision, region: props.region }),
  () => props.modelValue,
  (value) => emit('update:modelValue', value),
  { i18n, describeId, extraDescribe: suffixId, error: () => props.error, hint: () => props.hint, editable: () => editable.value, formatBound: (bound) => `${formatBoundNumber(bound)} %` },
)
</script>

<template>
  <div class="pi" :class="{ 'is-disabled': disabled, 'is-error': editor.messageText.value !== '' }">
    <label :for="inputId" class="pi-label">{{ label }}</label>
    <div class="pi-field">
      <input
        :id="inputId"
        class="pi-input n-num"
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
      <span :id="suffixId" class="pi-suffix">%</span>
    </div>
    <p v-if="editor.messageText.value" :id="describeId" class="pi-msg" role="alert"><NIcon name="error" :size="16" />{{ editor.messageText.value }}</p>
    <p v-else-if="hint" :id="describeId" class="pi-hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.pi { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.pi-label { padding-left: var(--sp-4); font-size: var(--fs-sm); font-weight: var(--fw-strong); color: var(--text-2); }
.pi-field { display: flex; align-items: center; gap: var(--sp-2); min-height: var(--h-control); padding: 0 var(--sp-4); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--inset), var(--ring-primary); }
.pi-field:has(.pi-input:focus-visible) { outline: var(--focus-w) solid var(--focus); outline-offset: var(--focus-off); }
.pi-input { flex: 1; min-width: 0; height: calc(var(--h-control) - var(--sp-1)); border: 0; outline: 0; background: transparent; font-size: var(--fs-md); color: var(--text); }
.pi-input:disabled { cursor: not-allowed; }
.pi-suffix { flex: none; font-size: var(--fs-md); font-weight: var(--fw-strong); color: var(--text-2); }
.pi.is-error .pi-field { box-shadow: var(--inset), var(--ring-error); }
.pi.is-disabled .pi-label, .pi.is-disabled .pi-suffix { color: var(--text-3); }
.pi.is-disabled .pi-field { opacity: var(--op-disabled); cursor: not-allowed; }
.pi-msg, .pi-hint { display: flex; align-items: center; gap: var(--sp-2); padding-left: var(--sp-4); font-size: var(--fs-xs); color: var(--text-2); }
.pi-msg { color: var(--error-fg); font-weight: var(--fw-medium); }
.pi-msg .n-icon { color: var(--error-ic); }
</style>
