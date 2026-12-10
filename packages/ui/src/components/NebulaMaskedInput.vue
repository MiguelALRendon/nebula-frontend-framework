<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import NIcon from './NIcon.vue'
import { useI18n } from '../utils/i18n'
import { engineFor, type MaskReason } from '../utils/maskPresets'

const props = withDefaults(defineProps<{
  label: string
  mask: string
  modelValue?: string
  region?: string
  disabled?: boolean
  readonly?: boolean
  hint?: string
}>(), { modelValue: '' })
const emit = defineEmits<{ 'update:modelValue': [v: string]; validate: [v: { valid: boolean; reason: MaskReason | null }] }>()

const i18n = useI18n()
const inputId = useId()
const describeId = useId()
const input = ref<HTMLInputElement | null>(null)
const reason = ref<MaskReason | null>(null)
const checked = ref(false)

const engine = computed(() => engineFor(props.mask, props.region))
const messageText = computed(() => (reason.value === null ? '' : i18n.t(`nebula.maskedinput.${reason.value}`)))
const successText = computed(() => i18n.t('nebula.maskedinput.valid'))
const showSuccess = computed(() => checked.value && reason.value === null && props.modelValue !== '')

function onInput(event: Event): void {
  if (props.readonly) return
  const element = event.target as HTMLInputElement
  const raw = element.value
  const cursor = element.selectionStart ?? raw.length
  let before = raw.slice(0, cursor)
  const after = raw.slice(cursor)
  let next = engine.value.format(raw)
  if ((event as InputEvent).inputType === 'deleteContentBackward' && next === props.modelValue) {
    before = [...engine.value.format(before)].slice(0, -1).join('')
    next = engine.value.format(before + after)
  }
  const caret = engine.value.format(before).length
  element.value = next
  element.setSelectionRange(caret, caret)
  reason.value = null
  checked.value = false
  emit('update:modelValue', next)
}

function validate(): void {
  reason.value = props.modelValue === '' ? null : engine.value.validate(props.modelValue)
  checked.value = true
  emit('validate', { valid: reason.value === null, reason: reason.value })
}

defineExpose({ validate })
</script>

<template>
  <div class="mi" :class="{ 'is-disabled': disabled, 'is-error': messageText !== '' }">
    <label :for="inputId" class="mi-label">{{ label }}</label>
    <div class="mi-field">
      <input
        :id="inputId"
        ref="input"
        class="mi-input"
        type="text"
        autocomplete="off"
        :value="modelValue"
        :disabled="disabled"
        :readonly="readonly"
        :aria-readonly="readonly ? 'true' : undefined"
        :aria-invalid="messageText !== '' ? 'true' : undefined"
        :aria-describedby="messageText || showSuccess || hint ? describeId : undefined"
        @input="onInput"
        @blur="validate"
      />
    </div>
    <p v-if="messageText" :id="describeId" class="mi-msg" role="alert"><NIcon name="error" :size="16" />{{ messageText }}</p>
    <p v-else-if="showSuccess" :id="describeId" class="mi-msg mi-okmsg" role="status"><NIcon name="success" :size="16" class="mi-ok" />{{ successText }}</p>
    <p v-else-if="hint" :id="describeId" class="mi-hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.mi { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.mi-label { padding-left: var(--sp-4); font-size: var(--fs-sm); font-weight: var(--fw-strong); color: var(--text-2); }
.mi-field { display: flex; align-items: center; gap: var(--sp-2); min-height: var(--h-control); padding: 0 var(--sp-4); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--inset), var(--ring-primary); }
.mi-field:has(.mi-input:focus-visible) { outline: var(--focus-w) solid var(--focus); outline-offset: var(--focus-off); }
.mi-input { flex: 1; min-width: 0; height: calc(var(--h-control) - var(--sp-1)); border: 0; outline: 0; background: transparent; font-size: var(--fs-md); color: var(--text); font-variant-numeric: tabular-nums; }
.mi-input:disabled { cursor: not-allowed; }
.mi-ok { color: var(--success-ic); }
.mi.is-error .mi-field { box-shadow: var(--inset), var(--ring-error); }
.mi.is-disabled .mi-label { color: var(--text-3); }
.mi.is-disabled .mi-field { opacity: var(--op-disabled); cursor: not-allowed; }
.mi-msg, .mi-hint { display: flex; align-items: center; gap: var(--sp-2); padding-left: var(--sp-4); font-size: var(--fs-xs); color: var(--text-2); }
.mi-msg { color: var(--error-fg); font-weight: var(--fw-medium); }
.mi-msg .n-icon { color: var(--error-ic); }
.mi-okmsg { color: var(--success-fg); }
.mi-okmsg .n-icon { color: var(--success-ic); }
</style>
