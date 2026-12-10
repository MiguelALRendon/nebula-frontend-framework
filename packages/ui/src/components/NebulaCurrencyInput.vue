<script setup lang="ts">
import { computed, useId } from 'vue'
import NIcon from './NIcon.vue'
import { useI18n } from '../utils/i18n'
import { useNumericEditor } from '../utils/useNumericField'

const props = withDefaults(defineProps<{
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
}>(), { modelValue: null, allowNegative: true })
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
  <div class="ci" :class="{ 'is-disabled': disabled, 'is-error': editor.messageText.value !== '' }">
    <label :for="inputId" class="ci-label">{{ label }}</label>
    <div class="ci-field">
      <input
        :id="inputId"
        class="ci-input n-num"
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
    </div>
    <p v-if="editor.messageText.value" :id="describeId" class="ci-msg" role="alert"><NIcon name="error" :size="16" />{{ editor.messageText.value }}</p>
    <p v-else-if="hint" :id="describeId" class="ci-hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.ci { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.ci-label { padding-left: var(--sp-4); font-size: var(--fs-sm); font-weight: var(--fw-strong); color: var(--text-2); }
.ci-field { display: flex; align-items: center; min-height: var(--h-control); padding: 0 var(--sp-4); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--inset), var(--ring-primary); }
.ci-field:has(.ci-input:focus-visible) { outline: var(--focus-w) solid var(--focus); outline-offset: var(--focus-off); }
.ci-input { flex: 1; min-width: 0; height: calc(var(--h-control) - var(--sp-1)); border: 0; outline: 0; background: transparent; font-size: var(--fs-md); color: var(--text); }
.ci-input:disabled { cursor: not-allowed; }
.ci.is-error .ci-field { box-shadow: var(--inset), var(--ring-error); }
.ci.is-disabled .ci-label { color: var(--text-3); }
.ci.is-disabled .ci-field { opacity: var(--op-disabled); cursor: not-allowed; }
.ci-msg, .ci-hint { display: flex; align-items: center; gap: var(--sp-2); padding-left: var(--sp-4); font-size: var(--fs-xs); color: var(--text-2); }
.ci-msg { color: var(--error-fg); font-weight: var(--fw-medium); }
.ci-msg .n-icon { color: var(--error-ic); }
</style>
