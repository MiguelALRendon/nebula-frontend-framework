<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import FieldShell from './internal/FieldShell.vue'
import NIcon from './NIcon.vue'
import NButton from './NButton.vue'
import { useI18n } from '../utils/i18n'
import { useLayer } from '../utils/layers'
import { isIso, parseIso, toIso } from '../utils/date/iso'
import { monthCells } from '../utils/date/month'
import { formatDate, useRegion } from '../utils/region'
import { placeBeside } from '../utils/popoverLayer'
import { tabStops, trapTab } from '../utils/trapTab'

const props = defineProps<{
  modelValue?: string
  label?: string
  required?: boolean
  error?: string
  success?: string
  hint?: string
  disabled?: boolean
  placeholder?: string
  min?: string
  today?: string
  region?: string
  id?: string
  describedBy?: string
  invalid?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [v: string]; blur: [] }>()

const generatedId = useId()
const controlId = computed(() => props.id ?? generatedId)
const i18n = useI18n()
const open = ref(false)
const layer = useLayer(open, { restoreFocus: false, onEscape: () => hide() })
const btn = ref<HTMLButtonElement>()
const pop = ref<HTMLElement>()
const pos = ref({ x: 0, y: 0, width: 0, maxHeight: 0, flip: false })
const today = computed(() => (isIso(props.today) ? props.today : toIso(new Date())))
const view = ref(new Date())
const focusDay = ref(today.value)

const regional = computed(() => ({ region: props.region, lang: i18n.locale }))
const firstDay = computed(() => useRegion(props.region).firstDayOfWeek)
const shown = computed(
  () => (props.modelValue && formatDate(props.modelValue, { day: 'numeric', month: 'long', year: 'numeric' }, regional.value)) || undefined,
)
const monthLabel = computed(() => formatDate(view.value, { month: 'long', year: 'numeric' }, regional.value))
const dayName = (d: string) => formatDate(d, { weekday: 'long', day: 'numeric', month: 'long' }, regional.value)
const cells = computed(() => monthCells(view.value.getFullYear(), view.value.getMonth(), firstDay.value))
const weekdays = computed(() => {
  const names = i18n.t('nebula.datepicker.weekdays').split(',')
  return [...names.slice(firstDay.value), ...names.slice(0, firstDay.value)]
})
const disabledDay = (d: string) => !!props.min && d < props.min

async function show() {
  if (props.disabled) return
  const base = parseIso(props.modelValue) ?? parseIso(today.value)!
  view.value = new Date(base.getFullYear(), base.getMonth(), 1)
  focusDay.value = toIso(base)
  open.value = true
  document.addEventListener('pointerdown', away, true)
  document.addEventListener('scroll', place, true)
  window.addEventListener('resize', place)
  await nextTick()
  pop.value?.focus()
}
async function place(event?: Event) {
  if (event && pop.value?.contains(event.target as Node)) return
  const viewport = { width: window.innerWidth, height: window.innerHeight }
  const scrolled = pop.value?.scrollTop
  pos.value = { ...pos.value, width: Math.min(332, viewport.width - 16), maxHeight: viewport.height - 16 }
  await nextTick()
  if (!pop.value) return
  pos.value = placeBeside(btn.value!.getBoundingClientRect(), pop.value.offsetHeight, viewport)
  if (!scrolled) return
  await nextTick()
  if (pop.value) pop.value.scrollTop = scrolled
}
watch(
  () => open.value && cells.value,
  () => place(),
)
function unlisten() {
  document.removeEventListener('pointerdown', away, true)
  document.removeEventListener('scroll', place, true)
  window.removeEventListener('resize', place)
}
function hide(refocus = true) {
  open.value = false
  unlisten()
  emit('blur')
  if (refocus) btn.value?.focus()
}
function leaveTrigger() {
  if (!open.value) emit('blur')
}
function away(e: Event) {
  if (!pop.value?.contains(e.target as Node) && !btn.value?.contains(e.target as Node)) hide(false)
}
function pick(d: string) {
  if (disabledDay(d)) return void pop.value?.focus()
  emit('update:modelValue', d)
  hide()
}
function clear() {
  emit('update:modelValue', '')
  hide()
}
const shiftMonth = (n: number) => {
  view.value = new Date(view.value.getFullYear(), view.value.getMonth() + n, 1)
}
function move(days: number) {
  const d = parseIso(focusDay.value)!
  d.setDate(d.getDate() + days)
  focusDay.value = toIso(d)
  if (d.getMonth() !== view.value.getMonth() || d.getFullYear() !== view.value.getFullYear()) view.value = new Date(d.getFullYear(), d.getMonth(), 1)
  void nextTick(() => pop.value?.querySelector('.d.foc')?.scrollIntoView?.({ block: 'nearest' }))
}
function key(e: KeyboardEvent) {
  if (e.key === 'Tab') return trapTab(e, tabStops(pop.value!), pop.value)
  if (e.key === 'Escape') {
    e.preventDefault()
    return hide()
  }
  const target = e.target as HTMLElement
  if (target !== pop.value && !target.classList.contains('d')) return
  const k: Record<string, () => void> = {
    ArrowLeft: () => move(-1),
    ArrowRight: () => move(1),
    ArrowUp: () => move(-7),
    ArrowDown: () => move(7),
    PageUp: () => shiftMonth(-1),
    PageDown: () => shiftMonth(1),
    Enter: () => pick(focusDay.value),
    ' ': () => pick(focusDay.value),
  }
  if (k[e.key]) {
    k[e.key]()
    e.preventDefault()
  }
}
onBeforeUnmount(unlisten)
</script>

<template>
  <FieldShell
    prefix="field"
    :box="false"
    :label="label"
    label-class="label"
    label-tag="label"
    :label-id="`${controlId}-l`"
    :required="required"
    :error="error"
    :success="success"
    :hint="hint"
    small
    error-icon="warning"
    error-icon-filled
    success-icon="check"
    :note-icon-size="14"
    class="is-date"
    :class="{ sunk: !!modelValue || open, err: !!error || invalid, ok: !!success && !error && !invalid }"
  >
    <button
      :id="props.id"
      ref="btn"
      type="button"
      class="control"
      :disabled="disabled"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-labelledby="label ? `${controlId}-l ${controlId}-v` : undefined"
      :aria-describedby="describedBy"
      :aria-invalid="!!error || invalid || undefined"
      @click="open ? hide() : show()"
      @keydown.down.prevent="show()"
      @blur="leaveTrigger"
    >
      <NIcon name="date" :size="18" class="lead" />
      <span :id="`${controlId}-v`" class="val" :class="{ ph: !shown }">{{ shown ?? placeholder ?? i18n.t('nebula.datepicker.placeholder') }}</span>
      <NIcon v-if="error || invalid" name="error" :size="18" class="se" filled /><NIcon v-else-if="success" name="success" :size="18" class="ss" filled />
    </button>
    <template #after>
      <Teleport to="body">
        <Transition name="pop">
          <div
            v-if="open"
            ref="pop"
            class="glass cal"
            role="dialog"
            :aria-label="i18n.t('nebula.datepicker.calendar', { month: monthLabel })"
            tabindex="-1"
            :style="{
              zIndex: layer.zIndex(1),
              left: pos.x + 'px',
              top: pos.y + 'px',
              width: pos.width + 'px',
              maxHeight: pos.maxHeight + 'px',
              transformOrigin: pos.flip ? 'bottom left' : 'top left',
            }"
            @keydown="key"
          >
            <header>
              <NButton icon="left" variant="bordered" size="sm" :label="i18n.t('nebula.datepicker.prevMonth')" @click="shiftMonth(-1)" />
              <b class="ml" aria-live="polite">{{ monthLabel }}</b>
              <NButton icon="right" variant="bordered" size="sm" :label="i18n.t('nebula.datepicker.nextMonth')" @click="shiftMonth(1)" />
            </header>
            <div class="grid" role="grid">
              <span v-for="(d, i) in weekdays" :key="i" class="dow" role="columnheader">{{ d }}</span>
              <template v-for="(c, i) in cells" :key="i">
                <span v-if="!c" />
                <button
                  v-else
                  type="button"
                  role="gridcell"
                  class="d"
                  :class="{ sel: c === modelValue, today: c === today, foc: c === focusDay, off: disabledDay(c) }"
                  :aria-selected="c === modelValue"
                  :aria-disabled="disabledDay(c)"
                  :aria-label="dayName(c)"
                  tabindex="-1"
                  @click="pick(c)"
                  @pointerenter="focusDay = c"
                  >{{ Number(c.slice(8)) }}</button
                >
              </template>
            </div>
            <footer
              ><NButton size="sm" variant="bordered" @click="pick(today)">{{ i18n.t('nebula.datepicker.today') }}</NButton
              ><NButton v-if="modelValue" size="sm" variant="bordered" icon="close" @click="clear">{{ i18n.t('nebula.datepicker.clear') }}</NButton></footer
            >
          </div>
        </Transition>
      </Teleport>
    </template>
  </FieldShell>
</template>

<style scoped>
.val {
  flex: 1;
}
.ph {
  color: var(--text-3);
}
.lead {
  color: var(--text-3);
}
.se {
  color: var(--error-ic);
}
.ss {
  color: var(--success-ic);
}
.cal {
  position: fixed;
  overflow-y: auto;
  padding: var(--sp-4);
  border-radius: var(--r-card);
  outline: 0;
  background: var(--glass-bg-strong);
}
header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-3);
}
.ml {
  font-family: var(--font-display);
}
.ml::first-letter {
  text-transform: uppercase;
}
.grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 4px;
  justify-items: center;
}
.dow {
  font-size: var(--fs-xs);
  font-weight: var(--fw-bold);
  color: var(--text-3);
  padding: 6px 0;
}
.d {
  width: 100%;
  max-width: 38px;
  min-width: var(--tap);
  aspect-ratio: 1;
  border-radius: 50%;
  font-weight: var(--fw-medium);
  font-size: var(--fs-sm);
  transition:
    box-shadow var(--dur),
    transform var(--dur-spring) var(--ease-spring),
    background var(--dur);
}
.d.foc,
.d:hover {
  box-shadow: var(--elev-1);
  transform: translateY(-1px);
}
.d:active {
  box-shadow: var(--inset);
  transform: none;
}
.d.today {
  color: var(--link);
  box-shadow: var(--ring-primary);
}
.d.sel {
  background: var(--filled-bg);
  color: var(--text-on-primary);
  box-shadow: var(--filled-shadow);
}
.d.foc {
  outline: 2.5px solid var(--focus);
  outline-offset: 1px;
}
.d.off {
  opacity: var(--op-disabled-cell);
  cursor: not-allowed;
}
footer {
  display: flex;
  justify-content: space-between;
  margin-top: var(--sp-4);
}
</style>
