<script setup lang="ts">
import { computed, ref } from 'vue'
import CalendarGrid, { type CalendarView } from './internal/CalendarGrid.vue'
import TimeColumns from './internal/TimeColumns.vue'
import PickerField from './internal/PickerField.vue'
import { clampDateTime, snapTimeToStep, splitTime } from '../utils/date/time'
import { isDisabled } from '../utils/date/range'
import { pad2, parseIso, toIso } from '../utils/date/iso'
import { useI18n } from '../utils/i18n'
import { formatDate } from '../utils/region'

const props = withDefaults(
  defineProps<{
    label: string
    modelValue?: string
    min?: string
    max?: string
    minuteStep?: number
    today?: string
    region?: string
    disabled?: boolean
  }>(),
  { modelValue: '', minuteStep: 1 },
)
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const i18n = useI18n()
const grid = ref<{ focus: () => void } | null>(null)
const picker = ref<InstanceType<typeof PickerField> | null>(null)
const view = ref<CalendarView>({ year: 2000, month: 0 })
const focusDay = ref('2000-01-01')
const date = ref<string | null>(null)
const hour = ref<number | null>(null)
const minute = ref<number | null>(null)

const todayIso = computed(() => (parseIso(props.today) ? props.today! : toIso(new Date())))
const parts = computed(() => {
  const [day, time] = props.modelValue.split('T')
  const clock = splitTime(time)
  return parseIso(day) && clock ? { day, ...clock } : null
})
const shown = computed(() => {
  if (!parts.value) return ''
  const { day, hour: h, minute: m } = parts.value
  const base = parseIso(day)!
  base.setHours(h, m)
  return formatDate(base, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }, { region: props.region, lang: i18n.locale })
})
const minDay = computed(() => props.min?.slice(0, 10))
const maxDay = computed(() => props.max?.slice(0, 10))
const minTime = computed(() => (date.value !== null && date.value === minDay.value ? props.min?.slice(11) : undefined))
const maxTime = computed(() => (date.value !== null && date.value === maxDay.value ? props.max?.slice(11) : undefined))

function sync(): void {
  if (date.value === null || hour.value === null || minute.value === null) return
  const typed = `${date.value}T${snapTimeToStep(`${pad2(hour.value)}:${pad2(minute.value)}`, props.minuteStep)}`
  const value = clampDateTime(typed, props.min, props.max)
  if (value === null) return
  if (value !== typed) {
    date.value = value.slice(0, 10)
    hour.value = Number(value.slice(11, 13))
    minute.value = Number(value.slice(14))
  }
  if (value !== props.modelValue) emit('update:modelValue', value)
}

async function open(): Promise<void> {
  if (props.disabled || picker.value?.open) return
  const base = parts.value
  const start = parseIso(base?.day) ?? parseIso(todayIso.value)!
  view.value = { year: start.getFullYear(), month: start.getMonth() }
  focusDay.value = toIso(start)
  date.value = base?.day ?? null
  const snapped = splitTime(base ? snapTimeToStep(`${pad2(base.hour)}:${pad2(base.minute)}`, props.minuteStep) : undefined)
  hour.value = snapped?.hour ?? null
  minute.value = snapped?.minute ?? null
  if (!(await picker.value!.show())) return
  grid.value?.focus()
}

function onSelect(iso: string): void {
  if (isDisabled(iso, minDay.value, maxDay.value)) return
  date.value = iso
  focusDay.value = iso
  sync()
}

function onHour(value: number): void {
  hour.value = value
  if (minute.value === null) minute.value = 0
  sync()
}

function onMinute(value: number): void {
  minute.value = value
  if (hour.value === null) hour.value = 0
  sync()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    picker.value?.hide()
  }
}
</script>

<template>
  <PickerField
    ref="picker"
    prefix="dt"
    :label="label"
    icon="calendar-clock"
    :value="shown"
    :placeholder="i18n.t('nebula.datetimepicker.placeholder')"
    :dialog-label="i18n.t('nebula.datetimepicker.dialog')"
    :width="520"
    :sized="false"
    :disabled="disabled"
    @request="open"
    @keydown="onKeydown"
  >
    <CalendarGrid
      ref="grid"
      v-model:view="view"
      v-model:focus-day="focusDay"
      :selected="date ?? undefined"
      :min="minDay"
      :max="maxDay"
      :today="todayIso"
      :region="region"
      @select="onSelect"
    />
    <TimeColumns
      :region="region"
      :hour="hour"
      :minute="minute"
      :minute-step="minuteStep"
      :min="minTime"
      :max="maxTime"
      @update:hour="onHour"
      @update:minute="onMinute"
      @confirm="picker?.hide()"
    />
  </PickerField>
</template>
