<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import FieldShell from './internal/FieldShell.vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'
import { engineFor, type MaskReason } from '../utils/maskPresets'

const props = withDefaults(
  defineProps<{
    label: string
    mask: string
    modelValue?: string
    region?: string
    disabled?: boolean
    readonly?: boolean
    hint?: string
  }>(),
  { modelValue: '' },
)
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
  <FieldShell
    prefix="mi"
    small
    :label="label"
    :label-for="inputId"
    :disabled="disabled"
    :invalid="messageText !== ''"
    :message-id="describeId"
    :error="messageText"
    :success="showSuccess ? successText : ''"
    :hint="hint"
  >
    <input
      :id="inputId"
      ref="input"
      class="n-field-input mi-input"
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
  </FieldShell>
</template>

<style scoped>
.mi-input {
  font-variant-numeric: tabular-nums;
}
</style>
