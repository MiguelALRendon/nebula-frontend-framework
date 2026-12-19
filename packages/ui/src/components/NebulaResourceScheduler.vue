<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaSegmented from './NebulaSegmented.vue'
import { useI18n } from '../utils/i18n'
import { addDays, parseIso, startOfWeek } from '../utils/date/iso'
import { formatDate, useRegion } from '../utils/region'
import { useRovingMarks } from '../utils/useRovingMarks'
import { useToday } from '../utils/useToday'
import {
  buildLayout,
  buildModel,
  columnTime,
  normalizeDate,
  normalizeRange,
  normalizeView,
  shiftPeriod,
  verticalNeighbor,
  type SchedulerSegment,
} from '../utils/schedulerModel'
import { SCHEDULER_VIEWS, type SchedulerErrorReason, type SchedulerEvent, type SchedulerResource, type SchedulerView } from '../utils/schedulerTypes'

const VERTICAL: Record<string, 1 | -1> = { ArrowDown: 1, ArrowUp: -1 }
const PAGING: Record<string, number> = { PageUp: -1, PageDown: 1 }

const props = withDefaults(
  defineProps<{
    resources: SchedulerResource[]
    events: SchedulerEvent[]
    view?: SchedulerView
    date?: string
    dayStartHour?: number
    dayEndHour?: number
    slotMinutes?: number
    region?: string
    label?: string
  }>(),
  { view: 'week', dayStartHour: 8, dayEndHour: 18, slotMinutes: 30 },
)
const emit = defineEmits<{
  'update:view': [view: SchedulerView]
  'update:date': [date: string]
  'event-select': [id: string]
  error: [reason: SchedulerErrorReason]
}>()

const i18n = useI18n()
const viewState = ref(props.view)
const dateState = ref(props.date)

watch(
  () => props.view,
  (value) => (viewState.value = value),
)
watch(
  () => props.date,
  (value) => (dateState.value = value),
)

const today = useToday()
const view = computed(() => normalizeView(viewState.value))
const anchor = computed(() => normalizeDate(dateState.value ?? today.value, today.value))
const range = computed(() => normalizeRange(props.dayStartHour, props.dayEndHour, props.slotMinutes))
const model = computed(() => buildModel(props.resources, props.events))
const firstDay = computed(() => useRegion(props.region).firstDayOfWeek)
const layout = computed(() => buildLayout(model.value, view.value, anchor.value.date, range.value.range, firstDay.value))
const heading = computed(() => props.label || i18n.t('nebula.resourcescheduler.label'))
const columnCount = computed(() => layout.value.columns.length)
const names = computed(() => new Map(model.value.rows.map((row) => [row.id, row.name])))
const items = computed(() => new Map(model.value.items.map((item) => [item.id, item])))
const problems = computed<SchedulerErrorReason[]>(() => {
  const reasons = new Set(model.value.errors)
  if (!range.value.valid) reasons.add('invalid-range')
  if (!anchor.value.valid) reasons.add('invalid-date')
  return [...reasons]
})
const cells = computed(() => {
  const map = new Map<string, SchedulerSegment[]>()
  for (const segment of layout.value.segments) {
    const key = `${segment.row}:${segment.column}`
    map.set(key, [...(map.get(key) ?? []), segment])
  }
  return map
})
const viewOptions = computed(() =>
  SCHEDULER_VIEWS.map((value) => {
    const text = i18n.t(`nebula.resourcescheduler.${value}`)
    return { value, label: text, textLabel: text }
  }),
)

const context = computed(() => ({ region: props.region }))
const text = (value: Date | string, options: Intl.DateTimeFormatOptions) => formatDate(value, options, context.value)
const periodText = computed(() => {
  const date = anchor.value.date
  if (view.value === 'day') return text(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const first = startOfWeek(date, firstDay.value)
  return `${text(first, { day: 'numeric', month: 'short' })} – ${text(addDays(first, 6), { day: 'numeric', month: 'short', year: 'numeric' })}`
})
const headers = computed(() =>
  layout.value.columns.map((column) =>
    view.value === 'day'
      ? text(columnTime(column), { hour: 'numeric', minute: '2-digit' })
      : text(parseIso(column.date) as Date, { weekday: 'short', day: 'numeric' }),
  ),
)

const stamp = (value: string) => text(new Date(value), { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

function describe(segment: SchedulerSegment): string {
  const item = items.value.get(segment.eventId)
  if (!item) return ''
  return i18n.t('nebula.resourcescheduler.eventLabel', {
    title: item.title || i18n.t('nebula.resourcescheduler.untitled'),
    resource: names.value.get(item.resourceId) ?? '',
    start: stamp(item.start),
    end: stamp(item.end),
  })
}

const titleOf = (segment: SchedulerSegment) => items.value.get(segment.eventId)?.title || i18n.t('nebula.resourcescheduler.untitled')

function blockStyle(segment: SchedulerSegment) {
  return {
    '--left': String(segment.left),
    '--width': String(segment.width),
    '--lane': String(segment.lane),
  }
}

const roving = useRovingMarks(
  () => layout.value.segments.map((segment) => segment.key),
  undefined,
  (key, pressed) => (pressed in VERTICAL ? verticalNeighbor(layout.value.segments, key, VERTICAL[pressed]) : undefined),
)

function setDate(date: string): void {
  dateState.value = date
  emit('update:date', date)
}

function setView(value: SchedulerView): void {
  viewState.value = value
  emit('update:view', value)
}

function shift(direction: number): void {
  setDate(shiftPeriod(anchor.value.date, view.value, direction))
}

function refocus(): void {
  void nextTick(() => (roving.root.value?.querySelector<HTMLElement>('[tabindex="0"]') ?? roving.root.value)?.focus())
}

function onKeydown(event: KeyboardEvent): void {
  if (Object.hasOwn(PAGING, event.key)) {
    event.preventDefault()
    shift(PAGING[event.key])
    refocus()
  } else roving.onKeydown(event)
}

watch(
  problems,
  (reasons) => {
    for (const reason of reasons) emit('error', reason)
  },
  { immediate: true },
)
</script>

<template>
  <section class="scheduler" role="region" :aria-label="heading">
    <div class="toolbar">
      <div class="nav">
        <NebulaButton size="sm" variant="bordered" icon="left" :label="i18n.t('nebula.resourcescheduler.prev')" @click="shift(-1)" />
        <NebulaButton size="sm" variant="bordered" icon="calendar" @click="setDate(today)">{{ i18n.t('nebula.resourcescheduler.today') }}</NebulaButton>
        <NebulaButton size="sm" variant="bordered" icon="right" :label="i18n.t('nebula.resourcescheduler.next')" @click="shift(1)" />
      </div>
      <p class="period n-num" aria-live="polite">{{ periodText }}</p>
      <NebulaSegmented :model-value="view" :options="viewOptions" :label="i18n.t('nebula.resourcescheduler.view')" @update:model-value="setView" />
    </div>
    <p v-if="model.rows.length === 0" class="empty" role="status">{{ i18n.t('nebula.resourcescheduler.empty') }}</p>
    <div v-else class="scroll">
      <div
        :ref="(element) => (roving.root.value = element as HTMLElement | null)"
        class="board"
        :class="`v-${view}`"
        role="grid"
        tabindex="-1"
        :aria-label="heading"
        :aria-colcount="columnCount + 1"
        :aria-rowcount="model.rows.length + 1"
        :style="{ '--cols': columnCount }"
        @keydown="onKeydown"
      >
        <div class="row head" role="row">
          <div class="rowhead" role="columnheader">
            <span class="sr-only">{{ i18n.t('nebula.resourcescheduler.resource') }}</span>
          </div>
          <div v-for="(header, column) in headers" :key="column" class="colhead n-num" role="columnheader">{{ header }}</div>
        </div>
        <div v-for="(row, rowIndex) in model.rows" :key="row.id" class="row" role="row" :style="{ '--lanes': layout.lanes[rowIndex] }">
          <div class="rowhead" role="rowheader">{{ row.name }}</div>
          <div v-for="(_, column) in layout.columns" :key="column" class="cell" role="gridcell">
            <button
              v-for="segment in cells.get(`${rowIndex}:${column}`)"
              :key="segment.key"
              type="button"
              class="block n-num"
              :data-mark="segment.key"
              :style="blockStyle(segment)"
              :tabindex="roving.tabbable.value === segment.key ? 0 : -1"
              :aria-label="describe(segment)"
              :title="describe(segment)"
              @focus="roving.onFocus(segment.key)"
              @click="emit('event-select', segment.eventId)"
            >
              <span class="label">{{ titleOf(segment) }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.scheduler {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
}
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-3);
}
.nav {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
}
.period {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  color: var(--text);
  font-size: var(--fs-md);
  font-weight: var(--fw-medium);
  text-align: left;
  overflow-wrap: anywhere;
}
.empty {
  margin: 0;
  color: var(--text-2);
  font-size: var(--fs-sm);
}
.scroll {
  min-width: 0;
  overflow-x: auto;
  scroll-padding-left: calc(var(--h-control) * 3);
  border-radius: var(--r-sm);
  background: var(--card);
  box-shadow: var(--card-shadow);
}
.board {
  --rh: calc(var(--h-control) * 3);
  --col-w: calc(var(--h-control) * 1.5);
  --lane-h: var(--h-control-sm);
  min-width: calc(var(--rh) + var(--cols) * var(--col-w));
  outline: none;
}
.board.v-week {
  --col-w: calc(var(--h-control) * 3);
}
.row {
  position: relative;
  display: grid;
  grid-template-columns: var(--rh) repeat(var(--cols), minmax(var(--col-w), 1fr));
  min-height: var(--h-row);
  border-bottom: var(--shell-line) solid var(--divider);
}
.row:last-child {
  border-bottom: 0;
}
.row:not(.head) {
  min-height: calc(var(--lanes) * (var(--lane-h) + var(--sp-1)) + var(--sp-1));
}
.rowhead,
.colhead {
  display: flex;
  align-items: center;
  padding: var(--sp-2) var(--sp-3);
  color: var(--text);
  font-size: var(--fs-sm);
  overflow-wrap: anywhere;
}
.colhead {
  justify-content: center;
  color: var(--text-2);
  text-align: center;
}
.rowhead {
  position: sticky;
  left: 0;
  z-index: calc(var(--z-sticky) + 1);
  background: var(--card);
  font-weight: var(--fw-medium);
}
.cell {
  border-left: var(--shell-line) solid var(--divider);
}
.block {
  position: absolute;
  top: calc(var(--sp-1) + var(--lane) * (var(--lane-h) + var(--sp-1)));
  left: calc(var(--rh) + (100% - var(--rh)) * var(--left));
  z-index: var(--z-sticky);
  box-sizing: border-box;
  width: calc((100% - var(--rh)) * var(--width));
  min-width: var(--tap);
  height: var(--lane-h);
  display: flex;
  align-items: center;
  padding: 0 var(--sp-2);
  border: 0;
  border-radius: var(--r-pill);
  background: var(--primary-tint);
  box-shadow: var(--ring-primary);
  color: var(--text);
  font-family: var(--font-ui);
  font-size: var(--fs-xs);
  text-align: left;
  cursor: pointer;
  transition: box-shadow var(--dur) var(--ease-out);
}
.label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.block:hover {
  box-shadow: var(--ring-primary), var(--elev-1);
}
.block:focus-visible {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
</style>
