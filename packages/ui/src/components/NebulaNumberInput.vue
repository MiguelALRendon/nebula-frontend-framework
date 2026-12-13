<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import FieldShell from './internal/FieldShell.vue'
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
  <FieldShell
    prefix="ni"
    small
    :label="label"
    :label-for="inputId"
    :disabled="disabled"
    :invalid="editor.messageText.value !== ''"
    :message-id="describeId"
    :error="editor.messageText.value"
    :hint="hint"
  >
      <button
        class="n-field-action ni-btn"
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
        class="n-field-input ni-input n-num"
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
        class="n-field-action ni-btn"
        type="button"
        tabindex="-1"
        :aria-label="i18n.t('nebula.numberinput.increase')"
        :disabled="!editable || editor.atMax.value"
        @click="editor.stepBy(1)"
      >
        <NIcon name="plus" :size="18" />
      </button>
  </FieldShell>
</template>

<style scoped>
.n-field :deep(.ni-field) { padding: 0 var(--sp-2); }
.ni-input { padding: 0 var(--sp-2); }
</style>
