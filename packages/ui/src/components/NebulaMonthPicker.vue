<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import NebulaButton from './NebulaButton.vue'
import PickerField from './internal/PickerField.vue'
import { monthIso, parseMonth } from '../utils/date/month'
import { useI18n } from '../utils/i18n'
import { formatDate } from '../utils/region'

const props = withDefaults(
  defineProps<{
    label: string
    modelValue?: string
    min?: string
    max?: string
    region?: string
    disabled?: boolean
  }>(),
  { modelValue: '' },
)
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const i18n = useI18n()
const picker = ref<InstanceType<typeof PickerField> | null>(null)
const year = ref(new Date().getFullYear())
const focus = ref(0)

const regional = computed(() => ({ region: props.region, lang: i18n.locale }))
const month = (index: number, y = year.value): Date => new Date(y, index, 1, 12)
const capitalize = (text: string): string => (text === '' ? text : text[0].toLocaleUpperCase(i18n.locale) + text.slice(1))
const nameOf = (index: number): string => capitalize(formatDate(month(index), { month: 'long' }, regional.value))
const shown = computed(() => {
  const parts = parseMonth(props.modelValue)
  return parts ? fullName(parts.year, parts.month) : ''
})
const fullName = (y: number, index: number): string => capitalize(formatDate(month(index, y), { month: 'long', year: 'numeric' }, regional.value))
const rows = computed(() => Array.from({ length: 4 }, (_, row) => [0, 1, 2].map((column) => row * 3 + column)))
const iso = (index: number): string => monthIso(year.value, index)
const blocked = (index: number): boolean =>
  (parseMonth(props.min) !== null && iso(index) < props.min!) || (parseMonth(props.max) !== null && iso(index) > props.max!)
const selected = (index: number): boolean => iso(index) === props.modelValue

function focusCell(): void {
  void nextTick(() => picker.value?.pop?.querySelector<HTMLElement>(`[data-month="${focus.value}"]`)?.focus())
}

async function open(): Promise<void> {
  if (props.disabled || picker.value?.open) return
  const parts = parseMonth(props.modelValue)
  const base = parts ?? { year: new Date().getFullYear(), month: new Date().getMonth() }
  year.value = base.year
  focus.value = base.month
  if (!(await picker.value!.show())) return
  focusCell()
}

function pick(index: number): void {
  if (blocked(index)) return
  if (iso(index) !== props.modelValue) emit('update:modelValue', iso(index))
  picker.value?.hide()
}

function shiftYear(delta: number): void {
  year.value += delta
}

function moveFocus(delta: number): void {
  const total = focus.value + delta
  year.value += Math.floor(total / 12)
  focus.value = ((total % 12) + 12) % 12
  focusCell()
}

function onKeydown(event: KeyboardEvent): void {
  const moves: Record<string, () => void> = {
    ArrowLeft: () => moveFocus(-1),
    ArrowRight: () => moveFocus(1),
    ArrowUp: () => moveFocus(-3),
    ArrowDown: () => moveFocus(3),
    PageUp: () => {
      shiftYear(-1)
      focusCell()
    },
    PageDown: () => {
      shiftYear(1)
      focusCell()
    },
    Home: () => {
      focus.value = 0
      focusCell()
    },
    End: () => {
      focus.value = 11
      focusCell()
    },
    Enter: () => pick(focus.value),
    ' ': () => pick(focus.value),
    Escape: () => picker.value?.hide(),
  }
  if (!(event.key in moves)) return
  event.preventDefault()
  moves[event.key]()
}
</script>

<template>
  <PickerField
    ref="picker"
    prefix="mp"
    :label="label"
    icon="date"
    :value="shown"
    :placeholder="i18n.t('nebula.monthpicker.placeholder')"
    :dialog-label="i18n.t('nebula.monthpicker.dialog')"
    :width="300"
    :disabled="disabled"
    @request="open"
    @keydown="onKeydown"
  >
    <header class="mp-head">
      <NebulaButton icon="left" variant="bordered" size="sm" :label="i18n.t('nebula.monthpicker.prevYear')" @click="shiftYear(-1)" />
      <b class="mp-year n-num" aria-live="polite">{{ year }}</b>
      <NebulaButton icon="right" variant="bordered" size="sm" :label="i18n.t('nebula.monthpicker.nextYear')" @click="shiftYear(1)" />
    </header>
    <div class="mp-grid" role="grid" :aria-label="String(year)">
      <div v-for="(row, index) in rows" :key="index" class="mp-row" role="row">
        <button
          v-for="cell in row"
          :key="cell"
          type="button"
          role="gridcell"
          class="mp-month"
          :class="{ 'is-selected': selected(cell), 'is-off': blocked(cell) }"
          :data-month="cell"
          :aria-selected="selected(cell)"
          :aria-disabled="blocked(cell) || undefined"
          :tabindex="cell === focus ? 0 : -1"
          @click="pick(cell)"
          ><span class="mp-name">{{ nameOf(cell) }}</span></button
        >
      </div>
    </div>
  </PickerField>
</template>

<style scoped>
.mp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--sp-3);
}
.mp-year {
  font-family: var(--font-display);
}
.mp-grid {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}
.mp-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--sp-2);
}
.mp-month {
  min-height: max(var(--tap), var(--h-control-sm));
  border-radius: var(--r-pill);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  color: var(--text);
  transition:
    box-shadow var(--dur),
    background var(--dur);
}
.mp-month:hover:not(.is-off) {
  box-shadow: var(--elev-1);
}
.mp-month.is-selected {
  background: var(--filled-bg);
  color: var(--text-on-primary);
  box-shadow: var(--filled-shadow), var(--ring-primary);
}
.mp-month.is-off {
  opacity: var(--op-disabled-cell);
  cursor: not-allowed;
}
</style>
