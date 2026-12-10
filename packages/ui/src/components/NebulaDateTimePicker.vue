<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import CalendarGrid, { type CalendarView } from './internal/CalendarGrid.vue'
import TimeColumns from './internal/TimeColumns.vue'
import NIcon from './NIcon.vue'
import { clampDateTime, isDisabled, pad2, parseIso, snapTimeToStep, splitTime, toIso } from '../utils/calendar'
import { useI18n } from '../utils/i18n'
import { usePopoverLayer } from '../utils/popoverLayer'
import { formatDate } from '../utils/region'

const props = withDefaults(defineProps<{
  label: string
  modelValue?: string
  min?: string
  max?: string
  minuteStep?: number
  today?: string
  region?: string
  disabled?: boolean
}>(), { modelValue: '', minuteStep: 1 })
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const i18n = useI18n()
const id = useId()
const dialogId = useId()
const button = ref<HTMLElement | null>(null)
const pop = ref<HTMLElement | null>(null)
const grid = ref<{ focus: () => void } | null>(null)
const layer = usePopoverLayer(button, pop, 520)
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
  return formatDate(base, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }, { region: props.region, lang: i18n.locale })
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
  if (props.disabled || layer.open.value) return
  const base = parts.value
  const start = parseIso(base?.day) ?? parseIso(todayIso.value)!
  view.value = { year: start.getFullYear(), month: start.getMonth() }
  focusDay.value = toIso(start)
  date.value = base?.day ?? null
  const snapped = splitTime(base ? snapTimeToStep(`${pad2(base.hour)}:${pad2(base.minute)}`, props.minuteStep) : undefined)
  hour.value = snapped?.hour ?? null
  minute.value = snapped?.minute ?? null
  await layer.show()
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
    layer.hide()
  }
}
</script>

<template>
  <div class="dt" :class="{ 'is-disabled': disabled, 'is-open': layer.open.value }">
    <span :id="`${id}-label`" class="dt-label">{{ label }}</span>
    <button
      :id="id"
      ref="button"
      class="dt-field"
      type="button"
      role="combobox"
      aria-haspopup="dialog"
      :aria-expanded="layer.open.value"
      :aria-controls="layer.open.value ? dialogId : undefined"
      :aria-labelledby="`${id}-label ${id}-value`"
      :disabled="disabled"
      @click="layer.open.value ? layer.hide() : open()"
      @keydown.down.prevent="open"
    >
      <NIcon name="calendar-clock" :size="18" class="dt-lead" />
      <span :id="`${id}-value`" class="dt-value n-num" :class="{ 'is-empty': !shown }">{{ shown || i18n.t('nebula.datetimepicker.placeholder') }}</span>
    </button>
    <Teleport to="body">
      <div
        v-if="layer.open.value"
        :id="dialogId"
        ref="pop"
        class="glass dt-pop"
        role="dialog"
        tabindex="-1"
        :aria-label="i18n.t('nebula.datetimepicker.dialog')"
        :style="{ left: `${layer.placement.value.x}px`, top: `${layer.placement.value.y}px`, maxHeight: `${layer.placement.value.maxHeight}px` }"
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
        <TimeColumns :hour="hour" :minute="minute" :minute-step="minuteStep" :min="minTime" :max="maxTime" @update:hour="onHour" @update:minute="onMinute" @confirm="layer.hide()" />
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.dt { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.dt-label { padding-left: var(--sp-4); font-size: var(--fs-sm); font-weight: var(--fw-strong); color: var(--text-2); }
.dt-field { display: flex; align-items: center; gap: var(--sp-2); width: 100%; min-height: var(--h-control); padding: 0 var(--sp-4); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--elev-1), var(--ring-primary); text-align: left; transition: box-shadow var(--dur); }
.dt-field:hover:not(:disabled) { box-shadow: var(--elev-2), var(--ring-primary); }
.dt.is-open .dt-field { box-shadow: var(--inset), var(--ring-primary); }
.dt-lead { flex: none; color: var(--text-2); }
.dt-value { flex: 1; text-align: left; color: var(--text); }
.dt-value.is-empty { color: var(--text-2); }
.dt.is-disabled .dt-label { color: var(--text-3); }
.dt.is-disabled .dt-field { opacity: var(--op-disabled); cursor: not-allowed; }
.dt-pop { position: fixed; z-index: var(--z-popover); display: flex; flex-wrap: wrap; gap: var(--sp-4); overflow-y: auto; padding: var(--sp-4); border-radius: var(--r-card); outline: 0; background: var(--glass-bg-strong); }
</style>
