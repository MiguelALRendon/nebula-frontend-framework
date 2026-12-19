<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import PickerField from './internal/PickerField.vue'
import TimeColumns from './internal/TimeColumns.vue'
import { isTimeDisabled, normalizeTime, snapTimeToStep, splitTime } from '../utils/date/time'
import { pad2 } from '../utils/date/iso'
import { useI18n } from '../utils/i18n'
import { formatDate, getHourCycle } from '../utils/region'

const props = withDefaults(
  defineProps<{
    label: string
    modelValue?: string
    minuteStep?: number
    min?: string
    max?: string
    region?: string
    disabled?: boolean
  }>(),
  { modelValue: '', minuteStep: 1 },
)
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const i18n = useI18n()
const id = useId()
const messageId = useId()
const problem = ref<'invalid' | 'outOfRange' | null>(null)
const input = ref<HTMLInputElement | null>(null)
const draft = ref<string | null>(null)
const hour = ref<number | null>(null)
const minute = ref<number | null>(null)
const picker = ref<InstanceType<typeof PickerField> | null>(null)

const hourCycle = computed(() => getHourCycle(props.region))
const twelve = computed(() => hourCycle.value === 'h12')
const shown = computed(() => {
  const parts = splitTime(props.modelValue)
  if (!parts) return ''
  return formatDate(
    new Date(2000, 0, 1, parts.hour, parts.minute),
    { hour: '2-digit', minute: '2-digit', hourCycle: hourCycle.value },
    { region: props.region, lang: i18n.locale },
  )
})
const text = computed(() => draft.value ?? shown.value)

function onTextInput(event: Event): void {
  draft.value = (event.target as HTMLInputElement).value
  problem.value = null
}

function commitText(): void {
  if (draft.value === null) return
  const raw = draft.value
  draft.value = null
  if (raw.trim() === '') {
    problem.value = null
    if (props.modelValue !== '') emit('update:modelValue', '')
    return
  }
  const normalized = normalizeTime(raw)
  if (normalized === null) {
    problem.value = 'invalid'
    return
  }
  const snapped = snapTimeToStep(normalized, props.minuteStep)
  if (isTimeDisabled(snapped, props.min, props.max)) {
    problem.value = 'outOfRange'
    return
  }
  problem.value = null
  if (snapped !== props.modelValue) emit('update:modelValue', snapped)
}

function commitPicker(): void {
  if (hour.value === null) {
    picker.value?.hide()
    return
  }
  const value = `${pad2(hour.value)}:${pad2(minute.value ?? 0)}`
  if (!isTimeDisabled(value, props.min, props.max) && value !== props.modelValue) emit('update:modelValue', value)
  problem.value = null
  picker.value?.hide()
}

async function openPicker(): Promise<void> {
  if (props.disabled || picker.value?.open) return
  const parts = splitTime(snapTimeToStep(props.modelValue, props.minuteStep))
  hour.value = parts?.hour ?? null
  minute.value = parts?.minute ?? null
  if (!(await picker.value!.show())) return
  picker.value?.pop?.querySelector<HTMLElement>('[role=option][tabindex="0"]')?.focus()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter') commitText()
  else if (event.key === 'ArrowDown') {
    event.preventDefault()
    void openPicker()
  }
}

function onDialogKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    picker.value?.hide()
  } else if (event.key === 'Tab') {
    const stops = [...(picker.value?.pop?.querySelectorAll<HTMLElement>('[role=option][tabindex="0"]') ?? [])]
    const index = stops.indexOf(document.activeElement as HTMLElement)
    const next = event.shiftKey ? index - 1 : index + 1
    event.preventDefault()
    stops[(next + stops.length) % stops.length]?.focus()
  }
}

function onHour(value: number): void {
  hour.value = value
  if (minute.value === null) minute.value = 0
}
</script>

<template>
  <PickerField
    ref="picker"
    prefix="tp"
    :label="label"
    :input-id="id"
    custom
    :dialog-label="i18n.t('nebula.timepicker.dialog')"
    :width="240"
    :sized="false"
    :disabled="disabled"
    :invalid="!!problem"
    :message-id="messageId"
    :error="problem ? i18n.t(twelve && problem === 'invalid' ? 'nebula.timepicker.invalid12' : `nebula.timepicker.${problem}`) : ''"
    @request="openPicker"
    @keydown="onDialogKeydown"
  >
    <template #field="{ open, dialogId, setAnchor }">
      <input
        :id="id"
        :ref="
          (element) => {
            input = element as HTMLInputElement | null
            setAnchor(element)
          }
        "
        class="n-field-input tp-input"
        type="text"
        role="combobox"
        inputmode="numeric"
        autocomplete="off"
        aria-haspopup="dialog"
        :aria-expanded="open"
        :aria-controls="open ? dialogId : undefined"
        :aria-invalid="problem ? 'true' : undefined"
        :aria-describedby="problem ? messageId : undefined"
        :value="text"
        :placeholder="i18n.t(twelve ? 'nebula.timepicker.placeholder12' : 'nebula.timepicker.placeholder')"
        :disabled="disabled"
        @input="onTextInput"
        @blur="commitText"
        @keydown="onKeydown"
      />
      <button
        class="n-field-action tp-open"
        type="button"
        tabindex="-1"
        :aria-label="i18n.t('nebula.timepicker.open')"
        :disabled="disabled"
        @click="picker?.toggle()"
      >
        <NebulaIcon name="clock" :size="18" />
      </button>
    </template>
    <TimeColumns
      :region="region"
      :hour="hour"
      :minute="minute"
      :minute-step="minuteStep"
      :min="min"
      :max="max"
      @update:hour="onHour"
      @update:minute="minute = $event"
      @confirm="commitPicker"
    />
  </PickerField>
</template>

<style scoped>
.n-field :deep(.tp-field) {
  padding: 0 var(--sp-2) 0 var(--sp-4);
}
.tp-input {
  font-variant-numeric: tabular-nums;
}
</style>
