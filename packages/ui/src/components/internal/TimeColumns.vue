<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { isTimeDisabled, minuteOptions } from '../../utils/date/time'
import { pad2 } from '../../utils/date/iso'
import { useI18n } from '../../utils/i18n'
import { formatDate, getHourCycle } from '../../utils/region'
import { clamp } from '../../utils/number'

const props = withDefaults(
  defineProps<{
    hour: number | null
    minute: number | null
    minuteStep?: number
    min?: string
    max?: string
    region?: string
  }>(),
  { minuteStep: 1 },
)
const emit = defineEmits<{ 'update:hour': [v: number]; 'update:minute': [v: number]; confirm: [] }>()

const i18n = useI18n()
const hours = Array.from({ length: 24 }, (_, index) => index)
const minutes = computed(() => minuteOptions(props.minuteStep))
const tabMinute = computed(() => {
  const target = props.minute ?? 0
  return minutes.value.reduce((best, option) => (Math.abs(option - target) < Math.abs(best - target) ? option : best), minutes.value[0])
})
const root = ref<HTMLElement | null>(null)

const twelve = computed(() => getHourCycle(props.region) === 'h12')
const hourText = (hour: number): string =>
  twelve.value ? formatDate(new Date(2000, 0, 1, hour), { hour: 'numeric', hourCycle: 'h12' }, { region: props.region }) : pad2(hour)

const hourBlocked = (hour: number): boolean =>
  isTimeDisabled(`${pad2(hour)}:59`, props.min, undefined) || isTimeDisabled(`${pad2(hour)}:00`, undefined, props.max)
const minuteBlocked = (minute: number): boolean => props.hour !== null && isTimeDisabled(`${pad2(props.hour)}:${pad2(minute)}`, props.min, props.max)

onMounted(() => {
  root.value?.querySelectorAll<HTMLElement>('[role=option][aria-selected="true"]').forEach((option) => option.scrollIntoView?.({ block: 'nearest' }))
})

function focusOption(list: 'hour' | 'minute', value: number): void {
  void nextTick(() => root.value?.querySelector<HTMLElement>(`[data-list="${list}"][data-value="${value}"]`)?.focus())
}

function nearest(values: number[], value: number | null, direction: 1 | -1): number {
  const index = value === null ? -1 : values.indexOf(value)
  if (index < 0) return direction === 1 ? values[0] : values[values.length - 1]
  return values[clamp(index + direction, 0, values.length - 1)]
}

function onKeydown(event: KeyboardEvent, list: 'hour' | 'minute'): void {
  const values = list === 'hour' ? hours : minutes.value
  const current = list === 'hour' ? props.hour : props.minute
  let next: number | null = null
  if (event.key === 'ArrowDown') next = nearest(values, current, 1)
  else if (event.key === 'ArrowUp') next = nearest(values, current, -1)
  else if (event.key === 'Home') next = values[0]
  else if (event.key === 'End') next = values[values.length - 1]
  else if (event.key === 'Enter') {
    event.preventDefault()
    emit('confirm')
    return
  }
  if (next === null) return
  event.preventDefault()
  choose(list, next)
}

function choose(list: 'hour' | 'minute', value: number): void {
  if (list === 'hour' ? hourBlocked(value) : minuteBlocked(value)) return
  if (list === 'hour') emit('update:hour', value)
  else emit('update:minute', value)
  focusOption(list, value)
}
</script>

<template>
  <div ref="root" class="tc">
    <div class="tc-list" role="listbox" :aria-label="i18n.t('nebula.timepicker.hours')" @keydown="onKeydown($event, 'hour')">
      <button
        v-for="hour in hours"
        :key="hour"
        class="tc-opt tc-num"
        type="button"
        role="option"
        data-list="hour"
        :data-value="hour"
        :aria-selected="hour === props.hour"
        :aria-disabled="hourBlocked(hour) || undefined"
        :tabindex="hour === (props.hour ?? 0) ? 0 : -1"
        @click="choose('hour', hour)"
        ><span class="tc-text">{{ hourText(hour) }}</span></button
      >
    </div>
    <div class="tc-list" role="listbox" :aria-label="i18n.t('nebula.timepicker.minutes')" @keydown="onKeydown($event, 'minute')">
      <button
        v-for="minute in minutes"
        :key="minute"
        class="tc-opt tc-num"
        type="button"
        role="option"
        data-list="minute"
        :data-value="minute"
        :aria-selected="minute === props.minute"
        :aria-disabled="minuteBlocked(minute) || undefined"
        :tabindex="minute === tabMinute ? 0 : -1"
        @click="choose('minute', minute)"
        ><span class="tc-text">{{ pad2(minute) }}</span></button
      >
    </div>
  </div>
</template>

<style scoped>
.tc {
  display: flex;
  gap: var(--sp-3);
}
.tc-list {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
  max-height: calc(var(--h-row) * 5);
  overflow-y: auto;
  padding: var(--sp-1);
}
.tc-opt {
  white-space: nowrap;
  padding: 0 var(--sp-2);
  min-width: calc(var(--h-control) + var(--sp-2));
  min-height: max(var(--tap), var(--h-control-sm));
  border-radius: var(--r-pill);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  color: var(--text);
  font-variant-numeric: tabular-nums;
  transition:
    box-shadow var(--dur),
    background var(--dur);
}
.tc-opt:hover:not([aria-disabled='true']) {
  box-shadow: var(--elev-1);
}
.tc-opt[aria-selected='true'] {
  background: var(--filled-bg);
  color: var(--text-on-primary);
  box-shadow: var(--filled-shadow), var(--ring-primary);
}
.tc-opt[aria-disabled='true'] {
  opacity: var(--op-disabled-cell);
  cursor: not-allowed;
}
</style>
