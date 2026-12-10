<script setup lang="ts">
import { computed, ref, useId } from 'vue'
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
}>(), { modelValue: null, step: 1 })
const emit = defineEmits<{ 'update:modelValue': [v: number | null] }>()

const i18n = useI18n()
const inputId = useId()
const describeId = useId()
const input = ref<HTMLInputElement | null>(null)

const editable = computed(() => !props.disabled && !props.readonly)
const editor = useNumericEditor(
  () => ({ kind: 'number', min: props.min, max: props.max, step: props.step, precision: props.precision, region: props.region }),
  () => props.modelValue,
  (value) => emit('update:modelValue', value),
  { i18n, describeId, error: () => props.error, hint: () => props.hint, editable: () => editable.value },
)

const onWheel = (event: WheelEvent): void => editor.onWheel(event, document.activeElement === input.value)
</script>

<template>
  <div class="ni" :class="{ 'is-disabled': disabled, 'is-error': editor.messageText.value !== '' }">
    <label :for="inputId" class="ni-label">{{ label }}</label>
    <div class="ni-field">
      <button
        class="ni-btn"
        type="button"
        tabindex="-1"
        :aria-label="i18n.t('nebula.numberinput.decrease')"
        :disabled="!editable || editor.atMin.value"
        @click="editor.stepBy(-1)"
      >
        <NIcon name="minus" :size="18" />
      </button>
      <input
        :id="inputId"
        ref="input"
        class="ni-input n-num"
        type="text"
        role="spinbutton"
        inputmode="decimal"
        autocomplete="off"
        :value="editor.text.value"
        :disabled="disabled"
        :readonly="readonly"
        :aria-readonly="readonly ? 'true' : undefined"
        v-bind="editor.aria.value"
        @focus="editor.onFocus"
        @input="editor.onInputEvent"
        @blur="editor.onBlur"
        @keydown="editor.onKeydown"
        @wheel="onWheel"
      />
      <button
        class="ni-btn"
        type="button"
        tabindex="-1"
        :aria-label="i18n.t('nebula.numberinput.increase')"
        :disabled="!editable || editor.atMax.value"
        @click="editor.stepBy(1)"
      >
        <NIcon name="plus" :size="18" />
      </button>
    </div>
    <p v-if="editor.messageText.value" :id="describeId" class="ni-msg" role="alert"><NIcon name="error" :size="16" />{{ editor.messageText.value }}</p>
    <p v-else-if="hint" :id="describeId" class="ni-hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.ni { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.ni-label { padding-left: var(--sp-4); font-size: var(--fs-sm); font-weight: var(--fw-strong); color: var(--text-2); }
.ni-field { display: flex; align-items: center; gap: var(--sp-2); min-height: var(--h-control); padding: 0 var(--sp-2); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--inset), var(--ring-primary); }
.ni-field:has(.ni-input:focus-visible) { outline: var(--focus-w) solid var(--focus); outline-offset: var(--focus-off); }
.ni-input { flex: 1; min-width: 0; height: calc(var(--h-control) - var(--sp-1)); padding: 0 var(--sp-2); border: 0; outline: 0; background: transparent; font-size: var(--fs-md); color: var(--text); }
.ni-input:disabled { cursor: not-allowed; }
.ni-btn { flex: none; display: inline-grid; place-items: center; width: calc(var(--h-control) - var(--sp-2)); height: calc(var(--h-control) - var(--sp-2)); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--elev-2), var(--ring-primary); color: var(--text); transition: box-shadow var(--dur), transform var(--dur-spring) var(--ease-spring); }
.ni-btn:hover:not(:disabled) { box-shadow: var(--elev-2-hover), var(--ring-primary); }
.ni-btn:active:not(:disabled) { box-shadow: var(--inset), var(--ring-primary); transform: scale(var(--press-scale)); }
.ni-btn:disabled { opacity: var(--op-disabled); cursor: not-allowed; box-shadow: var(--elev-1), var(--ring-primary); }
.ni.is-error .ni-field { box-shadow: var(--inset), var(--ring-error); }
.ni.is-disabled .ni-label { color: var(--text-3); }
.ni.is-disabled .ni-field { opacity: var(--op-disabled); cursor: not-allowed; }
.ni-msg, .ni-hint { display: flex; align-items: center; gap: var(--sp-2); padding-left: var(--sp-4); font-size: var(--fs-xs); color: var(--text-2); }
.ni-msg { color: var(--error-fg); font-weight: var(--fw-medium); }
.ni-msg .n-icon { color: var(--error-ic); }
</style>
