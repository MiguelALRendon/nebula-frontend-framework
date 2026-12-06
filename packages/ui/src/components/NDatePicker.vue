<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import NIcon from './NIcon.vue'
import NButton from './NButton.vue'
import { useI18n } from '../utils/i18n'
import { formatDate, useRegion } from '../utils/region'

/* Campo de fecha con calendario propio (vidrio nivel 3). Valor ISO `YYYY-MM-DD`. */
const props = defineProps<{ modelValue?: string; label?: string; required?: boolean; error?: string; success?: string; hint?: string; disabled?: boolean; placeholder?: string; min?: string; today?: string; region?: string }>()
const emit = defineEmits<{ 'update:modelValue': [v: string]; blur: [] }>()

const id = useId()
const i18n = useI18n()
const open = ref(false)
const btn = ref<HTMLButtonElement>()
const pop = ref<HTMLElement>()
const pos = ref({ x: 0, y: 0, width: 0, maxHeight: 0, flip: false })
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const parse = (s: string) => new Date(s + 'T12:00:00')
const existing = (s?: string) => (s && iso(parse(s)) === s ? parse(s) : null)
const today = computed(() => (existing(props.today) ? props.today! : iso(new Date())))
const view = ref(new Date())
const focusDay = ref(today.value)

const regional = computed(() => ({ region: props.region, lang: i18n.locale }))
const firstDay = computed(() => useRegion(props.region).firstDayOfWeek)
const shown = computed(() => (props.modelValue && formatDate(props.modelValue, { day: 'numeric', month: 'long', year: 'numeric' }, regional.value)) || undefined)
const monthLabel = computed(() => formatDate(view.value, { month: 'long', year: 'numeric' }, regional.value))
const dayName = (d: string) => formatDate(d, { weekday: 'long', day: 'numeric', month: 'long' }, regional.value)
const cells = computed(() => {
  const y = view.value.getFullYear(), m = view.value.getMonth(), first = (new Date(y, m, 1).getDay() - firstDay.value + 7) % 7, days = new Date(y, m + 1, 0).getDate()
  return Array.from({ length: Math.ceil((first + days) / 7) * 7 }, (_, i) => { const d = i - first + 1; return d < 1 || d > days ? null : iso(new Date(y, m, d)) })
})
const weekdays = computed(() => { const names = i18n.t('nebula.datepicker.weekdays').split(','); return [...names.slice(firstDay.value), ...names.slice(0, firstDay.value)] })
const disabledDay = (d: string) => !!props.min && d < props.min

async function show() {
  if (props.disabled) return
  const base = existing(props.modelValue) ?? parse(today.value)
  view.value = new Date(base.getFullYear(), base.getMonth(), 1); focusDay.value = iso(base)
  open.value = true
  document.addEventListener('pointerdown', away, true)
  document.addEventListener('scroll', place, true)
  window.addEventListener('resize', place)
  await nextTick(); pop.value?.focus()
}
async function place() {
  const width = Math.min(332, window.innerWidth - 16)
  pos.value = { ...pos.value, width, maxHeight: window.innerHeight - 16 }
  await nextTick()
  if (!pop.value) return
  const r = btn.value!.getBoundingClientRect(), height = pop.value.offsetHeight
  const below = r.bottom + 8, above = r.top - 8 - height, lowest = window.innerHeight - 8 - height
  const flip = below > lowest && r.top > window.innerHeight - r.bottom
  pos.value = { ...pos.value, x: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)), y: Math.max(8, Math.min(flip ? above : below, lowest)), flip }
}
watch(() => open.value && cells.value, place)
function unlisten() {
  document.removeEventListener('pointerdown', away, true)
  document.removeEventListener('scroll', place, true)
  window.removeEventListener('resize', place)
}
function hide(refocus = true) { open.value = false; unlisten(); emit('blur'); if (refocus) btn.value?.focus() }
function away(e: Event) { if (!pop.value?.contains(e.target as Node) && !btn.value?.contains(e.target as Node)) hide(false) }
function pick(d: string) { if (disabledDay(d)) return; emit('update:modelValue', d); hide() }
const shiftMonth = (n: number) => { view.value = new Date(view.value.getFullYear(), view.value.getMonth() + n, 1) }
function move(days: number) {
  const d = parse(focusDay.value); d.setDate(d.getDate() + days); focusDay.value = iso(d)
  if (d.getMonth() !== view.value.getMonth() || d.getFullYear() !== view.value.getFullYear()) view.value = new Date(d.getFullYear(), d.getMonth(), 1)
}
function key(e: KeyboardEvent) {
  const k: Record<string, () => void> = { ArrowLeft: () => move(-1), ArrowRight: () => move(1), ArrowUp: () => move(-7), ArrowDown: () => move(7), PageUp: () => shiftMonth(-1), PageDown: () => shiftMonth(1), Enter: () => pick(focusDay.value), ' ': () => pick(focusDay.value), Escape: () => hide(), Tab: () => hide(false) }
  if (k[e.key]) { k[e.key](); if (e.key !== 'Tab') e.preventDefault() }
}
onBeforeUnmount(unlisten)
</script>

<template>
  <div class="field" :class="{ sunk: !!modelValue || open, err: !!error, ok: !!success && !error }">
    <label v-if="label" :id="`${id}-l`" class="label">{{ label }}<span v-if="required" class="req" aria-hidden="true"> *</span></label>
    <button ref="btn" type="button" class="control" :disabled="disabled" aria-haspopup="dialog" :aria-expanded="open" :aria-labelledby="label ? `${id}-l` : undefined" :aria-invalid="!!error || undefined" @click="open ? hide() : show()" @keydown.down.prevent="show()">
      <NIcon name="date" :size="18" class="lead" />
      <span class="val" :class="{ ph: !shown }">{{ shown ?? placeholder ?? i18n.t('nebula.datepicker.placeholder') }}</span>
      <NIcon v-if="error" name="error" :size="18" class="se" filled /><NIcon v-else-if="success" name="success" :size="18" class="ss" filled />
    </button>
    <p class="msg" :class="{ e: error, s: success && !error }" :role="error ? 'alert' : undefined"><template v-if="error"><NIcon name="warning" :size="14" filled />{{ error }}</template><template v-else-if="success"><NIcon name="check" :size="14" />{{ success }}</template><template v-else-if="hint">{{ hint }}</template></p>

    <Teleport to="body">
      <Transition name="pop">
        <div v-if="open" ref="pop" class="glass cal" role="dialog" :aria-label="i18n.t('nebula.datepicker.calendar', { month: monthLabel })" tabindex="-1" :style="{ left: pos.x + 'px', top: pos.y + 'px', width: pos.width + 'px', maxHeight: pos.maxHeight + 'px', transformOrigin: pos.flip ? 'bottom left' : 'top left' }" @keydown="key">
          <header>
            <NButton icon="left" variant="bordered" size="sm" :label="i18n.t('nebula.datepicker.prevMonth')" @click="shiftMonth(-1)" />
            <b class="ml" aria-live="polite">{{ monthLabel }}</b>
            <NButton icon="right" variant="bordered" size="sm" :label="i18n.t('nebula.datepicker.nextMonth')" @click="shiftMonth(1)" />
          </header>
          <div class="grid" role="grid">
            <span v-for="(d, i) in weekdays" :key="i" class="dow" role="columnheader">{{ d }}</span>
            <template v-for="(c, i) in cells" :key="i">
              <span v-if="!c" />
              <button v-else type="button" role="gridcell" class="d" :class="{ sel: c === modelValue, today: c === today, foc: c === focusDay, off: disabledDay(c) }" :aria-selected="c === modelValue" :aria-disabled="disabledDay(c)" :aria-label="dayName(c)" tabindex="-1" @click="pick(c)" @pointerenter="focusDay = c">{{ Number(c.slice(8)) }}</button>
            </template>
          </div>
          <footer><NButton size="sm" variant="bordered" @click="pick(today)">{{ i18n.t('nebula.datepicker.today') }}</NButton><NButton v-if="modelValue" size="sm" variant="bordered" icon="close" @click="emit('update:modelValue', ''); hide()">{{ i18n.t('nebula.datepicker.clear') }}</NButton></footer>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.field { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.label { font-size: var(--fs-sm); font-weight: 600; color: var(--text-2); padding-left: var(--sp-4); } .req { color: var(--error-ic); }
.control { display: flex; align-items: center; gap: var(--sp-2); min-height: var(--h-control); padding: 0 var(--sp-4); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--elev-1); text-align: left; width: 100%; transition: box-shadow 150ms var(--ease-out); }
.control:hover:not(:disabled) { box-shadow: var(--elev-2); } .sunk .control { box-shadow: var(--inset); } .control[aria-expanded='true'] { box-shadow: var(--inset), 0 0 0 2px var(--focus); }
.err .control { box-shadow: var(--inset), 0 0 0 2px var(--error-em); animation: shake 320ms var(--ease-out); } .ok .control { box-shadow: var(--inset), 0 0 0 2px var(--success-em); }
.val { flex: 1; } .ph { color: var(--text-3); } .lead { color: var(--text-3); } .se { color: var(--error-ic); } .ss { color: var(--success-ic); }
.msg { display: flex; align-items: center; gap: 6px; padding-left: var(--sp-4); font-size: var(--fs-xs); color: var(--text-3); margin-top: -2px; } .msg:empty { display: none; }
.msg.e { color: var(--error-fg); font-weight: 560; } .msg.e .n-icon { color: var(--error-ic); } .msg.s { color: var(--success-fg); font-weight: 560; } .msg.s .n-icon { color: var(--success-ic); }
.cal { position: fixed; z-index: 950; overflow-y: auto; padding: var(--sp-4); border-radius: var(--r-card); outline: 0; background: var(--glass-bg-strong); }
header { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--sp-3); } .ml { font-family: var(--font-display); } .ml::first-letter { text-transform: uppercase; }
.grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; justify-items: center; }
.dow { font-size: var(--fs-xs); font-weight: 650; color: var(--text-3); padding: 6px 0; }
.d { width: 100%; max-width: 38px; min-width: var(--tap); aspect-ratio: 1; border-radius: 50%; font-weight: 560; font-size: var(--fs-sm); transition: box-shadow var(--dur), transform 360ms var(--ease-spring), background var(--dur); }
.d.foc, .d:hover { box-shadow: var(--elev-1); transform: translateY(-1px); } .d:active { box-shadow: var(--inset); transform: none; }
.d.today { color: var(--link); box-shadow: inset 0 0 0 1.5px var(--primary-lo); } .d.sel { background: var(--filled-bg); color: var(--text-on-primary); box-shadow: var(--filled-shadow); }
.d.foc { outline: 2.5px solid var(--focus); outline-offset: 1px; }
.d.off { opacity: 0.35; cursor: not-allowed; }
footer { display: flex; justify-content: space-between; margin-top: var(--sp-4); }
</style>
