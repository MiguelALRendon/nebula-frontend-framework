<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import CalendarGrid, { type CalendarView } from './internal/CalendarGrid.vue'
import NButton from './NButton.vue'
import NIcon from './NIcon.vue'
import { isDisabled, orderRange, parseIso, rangeShortcut, toIso, type IsoRange } from '../utils/calendar'
import { useI18n } from '../utils/i18n'
import { usePopoverLayer } from '../utils/popoverLayer'
import { formatDate } from '../utils/region'

export interface NebulaRangeShortcut { id: string; label: string; range: IsoRange | ((today: string) => IsoRange) }
export type NebulaDateRange = IsoRange

const props = withDefaults(defineProps<{
  label: string
  modelValue?: NebulaDateRange | null
  min?: string
  max?: string
  shortcuts?: NebulaRangeShortcut[]
  today?: string
  region?: string
  disabled?: boolean
}>(), { modelValue: null })
const emit = defineEmits<{ 'update:modelValue': [v: NebulaDateRange] }>()

const i18n = useI18n()
const id = useId()
const dialogId = useId()
const button = ref<HTMLElement | null>(null)
const pop = ref<HTMLElement | null>(null)
const grid = ref<{ focus: () => void } | null>(null)
const layer = usePopoverLayer(button, pop, 420)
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
const shown = computed(() => (props.modelValue && parseIso(props.modelValue.start) && parseIso(props.modelValue.end) ? `${short(props.modelValue.start)} – ${short(props.modelValue.end)}` : ''))
const rangeStart = computed(() => pending.value ?? props.modelValue?.start)
const rangeEnd = computed(() => (pending.value === null ? props.modelValue?.end : undefined))
const preview = computed(() => (pending.value === null ? null : (hovered.value ?? focusDay.value)))

async function open(): Promise<void> {
  if (props.disabled || layer.open.value) return
  const base = parseIso(props.modelValue?.start) ?? parseIso(todayIso.value)!
  view.value = { year: base.getFullYear(), month: base.getMonth() }
  focusDay.value = toIso(base)
  pending.value = null
  hovered.value = null
  await layer.show()
  grid.value?.focus()
}

function finish(range: IsoRange): void {
  pending.value = null
  emit('update:modelValue', range)
  layer.hide()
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
    layer.hide()
  }
}
</script>

<template>
  <div class="dr" :class="{ 'is-disabled': disabled, 'is-open': layer.open.value }">
    <span :id="`${id}-label`" class="dr-label">{{ label }}</span>
    <button
      :id="id"
      ref="button"
      class="dr-field"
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
      <NIcon name="date" :size="18" class="dr-lead" />
      <span :id="`${id}-value`" class="dr-value n-num" :class="{ 'is-empty': !shown }">{{ shown || i18n.t('nebula.daterangepicker.placeholder') }}</span>
    </button>
    <Teleport to="body">
      <div
        v-if="layer.open.value"
        :id="dialogId"
        ref="pop"
        class="glass dr-pop"
        role="dialog"
        tabindex="-1"
        :aria-label="i18n.t('nebula.daterangepicker.dialog')"
        :style="{ left: `${layer.placement.value.x}px`, top: `${layer.placement.value.y}px`, width: `${layer.placement.value.width}px`, maxHeight: `${layer.placement.value.maxHeight}px` }"
        @keydown="onKeydown"
      >
        <div class="dr-shortcuts" role="group" :aria-label="i18n.t('nebula.daterangepicker.shortcuts')">
          <NButton v-for="shortcut in list" :key="shortcut.id" size="sm" variant="bordered" :disabled="blocked(shortcut)" @click="applyShortcut(shortcut)">{{ shortcut.label }}</NButton>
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
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.dr { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.dr-label { padding-left: var(--sp-4); font-size: var(--fs-sm); font-weight: var(--fw-strong); color: var(--text-2); }
.dr-field { display: flex; align-items: center; gap: var(--sp-2); width: 100%; min-height: var(--h-control); padding: 0 var(--sp-4); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--elev-1), var(--ring-primary); text-align: left; transition: box-shadow var(--dur); }
.dr-field:hover:not(:disabled) { box-shadow: var(--elev-2), var(--ring-primary); }
.dr.is-open .dr-field { box-shadow: var(--inset), var(--ring-primary); }
.dr-lead { flex: none; color: var(--text-2); }
.dr-value { flex: 1; text-align: left; color: var(--text); }
.dr-value.is-empty { color: var(--text-2); }
.dr.is-disabled .dr-label { color: var(--text-3); }
.dr.is-disabled .dr-field { opacity: var(--op-disabled); cursor: not-allowed; }
.dr-pop { position: fixed; z-index: var(--z-popover); display: flex; flex-direction: column; gap: var(--sp-3); overflow-y: auto; padding: var(--sp-4); border-radius: var(--r-card); outline: 0; background: var(--glass-bg-strong); }
.dr-shortcuts { display: flex; flex-wrap: wrap; gap: var(--sp-2); }
</style>
