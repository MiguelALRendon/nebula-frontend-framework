<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import NebulaButton from '../NebulaButton.vue'
import { addDays, DAYS_PER_WEEK, parseIso, toIso, weekdayOffset } from '../../utils/date/iso'
import { addMonths, monthCells } from '../../utils/date/month'
import { isDisabled, orderRange } from '../../utils/date/range'
import { useI18n } from '../../utils/i18n'
import { formatDate, useRegion } from '../../utils/region'

export interface CalendarView {
  year: number
  month: number
}

const props = defineProps<{
  view: CalendarView
  focusDay: string
  selected?: string
  rangeStart?: string
  rangeEnd?: string
  preview?: string | null
  min?: string
  max?: string
  today?: string
  region?: string
}>()
const emit = defineEmits<{ 'update:view': [v: CalendarView]; 'update:focusDay': [v: string]; select: [v: string]; hover: [v: string | null] }>()

const i18n = useI18n()
const root = ref<HTMLElement | null>(null)
const regional = computed(() => ({ region: props.region, lang: i18n.locale }))
const weekStart = computed(() => useRegion(props.region).firstDayOfWeek)
const monthLabel = computed(() => formatDate(new Date(props.view.year, props.view.month, 1, 12), { month: 'long', year: 'numeric' }, regional.value))
const dayName = (iso: string): string => formatDate(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, regional.value)
const weekdays = computed(() =>
  Array.from({ length: DAYS_PER_WEEK }, (_, index) => formatDate(addDays('2023-01-01', weekStart.value + index), { weekday: 'narrow' }, regional.value)),
)
const weeks = computed(() => {
  const cells = monthCells(props.view.year, props.view.month, weekStart.value)
  return Array.from({ length: cells.length / DAYS_PER_WEEK }, (_, index) => cells.slice(index * DAYS_PER_WEEK, (index + 1) * DAYS_PER_WEEK))
})
const bounds = computed(() => (props.rangeStart ? orderRange(props.rangeStart, props.rangeEnd ?? props.preview ?? props.rangeStart) : null))

const isEdge = (iso: string): boolean => iso === props.selected || (bounds.value !== null && (iso === bounds.value.start || iso === bounds.value.end))
const isStrictlyBetween = (iso: string): boolean => bounds.value !== null && iso > bounds.value.start && iso < bounds.value.end

function shift(delta: number): void {
  emit('update:view', addMonths(props.view.year, props.view.month, delta))
}

function focusCell(iso: string): void {
  void nextTick(() => root.value?.querySelector<HTMLElement>(`[data-iso="${iso}"]`)?.focus())
}

function goTo(iso: string): void {
  const date = parseIso(iso)
  if (!date) return
  emit('update:focusDay', iso)
  if (date.getFullYear() !== props.view.year || date.getMonth() !== props.view.month) emit('update:view', { year: date.getFullYear(), month: date.getMonth() })
  focusCell(iso)
}

function pick(iso: string): void {
  if (!isDisabled(iso, props.min, props.max)) emit('select', iso)
}

function onKeydown(event: KeyboardEvent): void {
  const date = parseIso(props.focusDay)
  if (!date) return
  const offset = weekdayOffset(date.getDay(), weekStart.value)
  const moves: Record<string, () => void> = {
    ArrowLeft: () => goTo(addDays(props.focusDay, -1)),
    ArrowRight: () => goTo(addDays(props.focusDay, 1)),
    ArrowUp: () => goTo(addDays(props.focusDay, -DAYS_PER_WEEK)),
    ArrowDown: () => goTo(addDays(props.focusDay, DAYS_PER_WEEK)),
    Home: () => goTo(addDays(props.focusDay, -offset)),
    End: () => goTo(addDays(props.focusDay, 6 - offset)),
    PageUp: () => goTo(monthShifted(date, -1)),
    PageDown: () => goTo(monthShifted(date, 1)),
    Enter: () => pick(props.focusDay),
    ' ': () => pick(props.focusDay),
  }
  if (!(event.key in moves)) return
  event.preventDefault()
  moves[event.key]()
}

function monthShifted(date: Date, delta: number): string {
  const target = addMonths(date.getFullYear(), date.getMonth(), delta)
  const last = new Date(target.year, target.month + 1, 0).getDate()
  return toIso(new Date(target.year, target.month, Math.min(date.getDate(), last)))
}

defineExpose({ focus: () => focusCell(props.focusDay) })
</script>

<template>
  <div ref="root" class="cg">
    <header class="cg-head">
      <NebulaButton icon="left" variant="bordered" size="sm" :label="i18n.t('nebula.calendar.prevMonth')" @click="shift(-1)" />
      <b class="cg-month" aria-live="polite">{{ monthLabel }}</b>
      <NebulaButton icon="right" variant="bordered" size="sm" :label="i18n.t('nebula.calendar.nextMonth')" @click="shift(1)" />
    </header>
    <div class="cg-grid" role="grid" :aria-label="monthLabel" @keydown="onKeydown">
      <div class="cg-row" role="row">
        <span v-for="(name, index) in weekdays" :key="index" class="cg-dow" role="columnheader">{{ name }}</span>
      </div>
      <div v-for="(week, row) in weeks" :key="row" class="cg-row" role="row">
        <template v-for="(cell, column) in week" :key="column">
          <span v-if="!cell" role="gridcell" aria-hidden="true" />
          <button
            v-else
            type="button"
            role="gridcell"
            class="cg-day"
            :class="{ 'is-edge': isEdge(cell), 'is-in': isStrictlyBetween(cell), 'is-today': cell === today, 'is-off': isDisabled(cell, min, max) }"
            :data-iso="cell"
            :aria-selected="isEdge(cell) || isStrictlyBetween(cell)"
            :aria-disabled="isDisabled(cell, min, max) || undefined"
            :aria-current="cell === today ? 'date' : undefined"
            :aria-label="dayName(cell)"
            :tabindex="cell === focusDay ? 0 : -1"
            @click="pick(cell)"
            @pointerenter="emit('hover', cell)"
            @pointerleave="emit('hover', null)"
            ><span class="cg-num">{{ Number(cell.slice(8)) }}</span></button
          >
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cg {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: min(calc(var(--h-control) * 7), calc(100vw - var(--sp-1) * 18));
}
.cg-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.cg-month {
  font-family: var(--font-display);
}
.cg-month::first-letter {
  text-transform: uppercase;
}
.cg-grid {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
}
.cg-row {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: var(--sp-1);
  justify-items: center;
}
.cg-dow {
  font-size: var(--fs-xs);
  font-weight: var(--fw-bold);
  color: var(--text-2);
  padding: var(--sp-1) 0;
}
.cg-day {
  width: 100%;
  max-width: var(--day-size);
  min-width: var(--tap);
  min-height: var(--tap);
  aspect-ratio: 1;
  border-radius: var(--r-pill);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  color: var(--text);
  font-variant-numeric: tabular-nums;
  transition:
    box-shadow var(--dur),
    transform var(--dur-spring) var(--ease-spring),
    background var(--dur);
}
.cg-day:hover:not(.is-off) {
  box-shadow: var(--elev-1);
}
.cg-day:active:not(.is-off) {
  box-shadow: var(--inset);
}
.cg-day.is-today {
  color: var(--link-strong);
  box-shadow: var(--ring-primary);
}
.cg-day.is-in {
  background: var(--primary-tint);
  box-shadow: var(--ring-primary);
}
.cg-day.is-edge {
  background: var(--filled-bg);
  color: var(--text-on-primary);
  box-shadow: var(--filled-shadow), var(--ring-primary);
}
.cg-day.is-off {
  opacity: var(--op-disabled-cell);
  cursor: not-allowed;
}
</style>
