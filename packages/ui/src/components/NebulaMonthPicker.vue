<script setup lang="ts">
import { computed, nextTick, ref, useId } from 'vue'
import NButton from './NButton.vue'
import NIcon from './NIcon.vue'
import { monthIso, parseMonth } from '../utils/calendar'
import { useI18n } from '../utils/i18n'
import { usePopoverLayer } from '../utils/popoverLayer'
import { formatDate } from '../utils/region'

const props = withDefaults(defineProps<{
  label: string
  modelValue?: string
  min?: string
  max?: string
  region?: string
  disabled?: boolean
}>(), { modelValue: '' })
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const i18n = useI18n()
const id = useId()
const dialogId = useId()
const button = ref<HTMLElement | null>(null)
const pop = ref<HTMLElement | null>(null)
const layer = usePopoverLayer(button, pop, 300)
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
const blocked = (index: number): boolean => (parseMonth(props.min) !== null && iso(index) < props.min!) || (parseMonth(props.max) !== null && iso(index) > props.max!)
const selected = (index: number): boolean => iso(index) === props.modelValue

function focusCell(): void {
  void nextTick(() => pop.value?.querySelector<HTMLElement>(`[data-month="${focus.value}"]`)?.focus())
}

async function open(): Promise<void> {
  if (props.disabled || layer.open.value) return
  const parts = parseMonth(props.modelValue)
  const base = parts ?? { year: new Date().getFullYear(), month: new Date().getMonth() }
  year.value = base.year
  focus.value = base.month
  await layer.show()
  focusCell()
}

function pick(index: number): void {
  if (blocked(index)) return
  if (iso(index) !== props.modelValue) emit('update:modelValue', iso(index))
  layer.hide()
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
    Escape: () => layer.hide(),
  }
  if (!(event.key in moves)) return
  event.preventDefault()
  moves[event.key]()
}
</script>

<template>
  <div class="mp" :class="{ 'is-disabled': disabled, 'is-open': layer.open.value }">
    <span :id="`${id}-label`" class="mp-label">{{ label }}</span>
    <button
      :id="id"
      ref="button"
      class="mp-field"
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
      <NIcon name="date" :size="18" class="mp-lead" />
      <span :id="`${id}-value`" class="mp-value n-num" :class="{ 'is-empty': !shown }">{{ shown || i18n.t('nebula.monthpicker.placeholder') }}</span>
    </button>
    <Teleport to="body">
      <div
        v-if="layer.open.value"
        :id="dialogId"
        ref="pop"
        class="glass mp-pop"
        role="dialog"
        tabindex="-1"
        :aria-label="i18n.t('nebula.monthpicker.dialog')"
        :style="{ left: `${layer.placement.value.x}px`, top: `${layer.placement.value.y}px`, width: `${layer.placement.value.width}px`, maxHeight: `${layer.placement.value.maxHeight}px` }"
        @keydown="onKeydown"
      >
        <header class="mp-head">
          <NButton icon="left" variant="bordered" size="sm" :label="i18n.t('nebula.monthpicker.prevYear')" @click="shiftYear(-1)" />
          <b class="mp-year n-num" aria-live="polite">{{ year }}</b>
          <NButton icon="right" variant="bordered" size="sm" :label="i18n.t('nebula.monthpicker.nextYear')" @click="shiftYear(1)" />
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
            ><span class="mp-name">{{ nameOf(cell) }}</span></button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.mp { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.mp-label { padding-left: var(--sp-4); font-size: var(--fs-sm); font-weight: var(--fw-strong); color: var(--text-2); }
.mp-field { display: flex; align-items: center; gap: var(--sp-2); width: 100%; min-height: var(--h-control); padding: 0 var(--sp-4); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--elev-1), var(--ring-primary); text-align: left; transition: box-shadow var(--dur); }
.mp-field:hover:not(:disabled) { box-shadow: var(--elev-2), var(--ring-primary); }
.mp.is-open .mp-field { box-shadow: var(--inset), var(--ring-primary); }
.mp-lead { flex: none; color: var(--text-2); }
.mp-value { flex: 1; text-align: left; color: var(--text); }
.mp-value.is-empty { color: var(--text-2); }
.mp.is-disabled .mp-label { color: var(--text-3); }
.mp.is-disabled .mp-field { opacity: var(--op-disabled); cursor: not-allowed; }
.mp-pop { position: fixed; z-index: var(--z-popover); overflow-y: auto; padding: var(--sp-4); border-radius: var(--r-card); outline: 0; background: var(--glass-bg-strong); }
.mp-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--sp-3); }
.mp-year { font-family: var(--font-display); }
.mp-grid { display: flex; flex-direction: column; gap: var(--sp-2); }
.mp-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--sp-2); }
.mp-month { min-height: max(var(--tap), var(--h-control-sm)); border-radius: var(--r-pill); font-size: var(--fs-sm); font-weight: var(--fw-medium); color: var(--text); transition: box-shadow var(--dur), background var(--dur); }
.mp-month:hover:not(.is-off) { box-shadow: var(--elev-1); }
.mp-month.is-selected { background: var(--filled-bg); color: var(--text-on-primary); box-shadow: var(--filled-shadow), var(--ring-primary); }
.mp-month.is-off { opacity: 0.35; cursor: not-allowed; }
</style>
