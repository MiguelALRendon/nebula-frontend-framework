<script setup lang="ts">
import { computed, ref } from 'vue'
import CalendarGrid, { type CalendarView } from './internal/CalendarGrid.vue'
import NebulaButton from './NebulaButton.vue'
import PickerField from './internal/PickerField.vue'
import { isDisabled, orderRange, rangeShortcut, type IsoRange } from '../utils/date/range'
import { parseIso, toIso } from '../utils/date/iso'
import { useI18n } from '../utils/i18n'
import { formatDate } from '../utils/region'

export interface NebulaRangeShortcut {
  id: string
  label: string
  range: IsoRange | ((today: string) => IsoRange)
}
export type NebulaDateRange = IsoRange

const props = withDefaults(
  defineProps<{
    label: string
    modelValue?: NebulaDateRange | null
    min?: string
    max?: string
    shortcuts?: NebulaRangeShortcut[]
    today?: string
    region?: string
    disabled?: boolean
  }>(),
  { modelValue: null },
)
const emit = defineEmits<{ 'update:modelValue': [v: NebulaDateRange] }>()

const i18n = useI18n()
const grid = ref<{ focus: () => void } | null>(null)
const picker = ref<InstanceType<typeof PickerField> | null>(null)
const view = ref<CalendarView>({ year: 2000, month: 0 })
const focusDay = ref('2000-01-01')
const pending = ref<string | null>(null)
const hovered = ref<string | null>(null)

const todayIso = computed(() => (parseIso(props.today) ? props.today! : toIso(new Date())))
const list = computed<NebulaRangeShortcut[]>(
  () =>
    props.shortcuts ?? [
      { id: 'thisMonth', label: i18n.t('nebula.daterangepicker.thisMonth'), range: rangeShortcut('thisMonth', todayIso.value) },
      { id: 'last30Days', label: i18n.t('nebula.daterangepicker.last30Days'), range: rangeShortcut('last30Days', todayIso.value) },
    ],
)
const resolve = (shortcut: NebulaRangeShortcut): IsoRange => (typeof shortcut.range === 'function' ? shortcut.range(todayIso.value) : shortcut.range)
const blocked = (shortcut: NebulaRangeShortcut): boolean => {
  const range = resolve(shortcut)
  return isDisabled(range.start, props.min, props.max) || isDisabled(range.end, props.min, props.max)
}
const regional = computed(() => ({ region: props.region, lang: i18n.locale }))
const short = (iso: string): string => formatDate(iso, { day: 'numeric', month: 'short', year: 'numeric' }, regional.value)
const shown = computed(() =>
  props.modelValue && parseIso(props.modelValue.start) && parseIso(props.modelValue.end)
    ? `${short(props.modelValue.start)} – ${short(props.modelValue.end)}`
    : '',
)
const rangeStart = computed(() => pending.value ?? props.modelValue?.start)
const rangeEnd = computed(() => (pending.value === null ? props.modelValue?.end : undefined))
const preview = computed(() => (pending.value === null ? null : (hovered.value ?? focusDay.value)))

async function open(): Promise<void> {
  if (props.disabled || picker.value?.open) return
  const base = parseIso(props.modelValue?.start) ?? parseIso(todayIso.value)!
  view.value = { year: base.getFullYear(), month: base.getMonth() }
  focusDay.value = toIso(base)
  pending.value = null
  hovered.value = null
  if (!(await picker.value!.show())) return
  grid.value?.focus()
}

function finish(range: IsoRange): void {
  pending.value = null
  emit('update:modelValue', range)
  picker.value?.hide()
}

function onSelect(iso: string): void {
  if (pending.value === null) {
    pending.value = iso
    return
  }
  finish(orderRange(pending.value, iso))
}

function applyShortcut(shortcut: NebulaRangeShortcut): void {
  if (!blocked(shortcut)) finish(resolve(shortcut))
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    pending.value = null
    picker.value?.hide()
  }
}
</script>

<template>
  <PickerField
    ref="picker"
    prefix="dr"
    :label="label"
    icon="date"
    :value="shown"
    :placeholder="i18n.t('nebula.daterangepicker.placeholder')"
    :dialog-label="i18n.t('nebula.daterangepicker.dialog')"
    :width="420"
    :disabled="disabled"
    @request="open"
    @keydown="onKeydown"
  >
    <div class="dr-shortcuts" role="group" :aria-label="i18n.t('nebula.daterangepicker.shortcuts')">
      <NebulaButton v-for="shortcut in list" :key="shortcut.id" size="sm" variant="bordered" :disabled="blocked(shortcut)" @click="applyShortcut(shortcut)">{{
        shortcut.label
      }}</NebulaButton>
    </div>
    <CalendarGrid
      ref="grid"
      v-model:view="view"
      v-model:focus-day="focusDay"
      :range-start="rangeStart"
      :range-end="rangeEnd"
      :preview="preview"
      :min="min"
      :max="max"
      :today="todayIso"
      :region="region"
      @select="onSelect"
      @hover="hovered = $event"
    />
  </PickerField>
</template>

<style scoped>
.dr-shortcuts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
}
</style>
