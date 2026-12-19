<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import FieldShell from './internal/FieldShell.vue'
import CalendarGrid, { type CalendarView } from './internal/CalendarGrid.vue'
import NebulaIcon from './NebulaIcon.vue'
import NebulaButton from './NebulaButton.vue'
import { useI18n } from '../utils/i18n'
import { isIso, parseIso, toIso } from '../utils/date/iso'
import { isDisabled } from '../utils/date/range'
import { formatDate } from '../utils/region'
import { usePopoverLayer } from '../utils/popoverLayer'
import { tabStops, trapTab } from '../utils/trapTab'
import { ICON_SIZE } from '../utils/iconSizes'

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
const btn = ref<HTMLButtonElement | null>(null)
const pop = ref<HTMLElement | null>(null)
const grid = ref<{ focus: () => void } | null>(null)
const layer = usePopoverLayer(btn, pop)
const open = layer.open
const today = computed(() => (isIso(props.today) ? props.today : toIso(new Date())))
const view = ref<CalendarView>({ year: 2000, month: 0 })
const focusDay = ref(today.value)

const regional = computed(() => ({ region: props.region, lang: i18n.locale }))
const shown = computed(
  () => (props.modelValue && formatDate(props.modelValue, { day: 'numeric', month: 'long', year: 'numeric' }, regional.value)) || undefined,
)
const monthLabel = computed(() => formatDate(new Date(view.value.year, view.value.month, 1, 12), { month: 'long', year: 'numeric' }, regional.value))
const messageId = computed(() => `${controlId.value}-m`)
const describedByIds = computed(
  () => [props.describedBy, props.error || props.success || props.hint ? messageId.value : undefined].filter(Boolean).join(' ') || undefined,
)

watch(open, (isOpen) => {
  if (!isOpen) emit('blur')
})

async function show() {
  if (props.disabled || open.value) return
  const base = parseIso(props.modelValue) ?? parseIso(today.value)!
  view.value = { year: base.getFullYear(), month: base.getMonth() }
  focusDay.value = toIso(base)
  await layer.show()
  await nextTick()
  grid.value?.focus()
}
function leaveTrigger() {
  if (!open.value) emit('blur')
}
function pick(d: string) {
  if (isDisabled(d, props.min)) return void pop.value?.focus()
  emit('update:modelValue', d)
  layer.hide()
}
function clear() {
  emit('update:modelValue', '')
  layer.hide()
}
function key(e: KeyboardEvent) {
  if (e.key === 'Tab' && pop.value) trapTab(e, tabStops(pop.value), pop.value)
}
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
    :message-id="messageId"
    small
    error-icon="warning"
    error-icon-filled
    success-icon="check"
    :note-icon-size="ICON_SIZE.small"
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
      :aria-describedby="describedByIds"
      :aria-invalid="!!error || invalid || undefined"
      @click="open ? layer.hide() : show()"
      @keydown.down.prevent="show()"
      @blur="leaveTrigger"
    >
      <NebulaIcon name="date" :size="ICON_SIZE.field" class="lead" />
      <span :id="`${controlId}-v`" class="val n-num" :class="{ ph: !shown }">{{ shown ?? placeholder ?? i18n.t('nebula.datepicker.placeholder') }}</span>
      <NebulaIcon v-if="error || invalid" name="error" :size="ICON_SIZE.field" class="se" filled /><NebulaIcon
        v-else-if="success"
        name="success"
        :size="ICON_SIZE.field"
        class="ss"
        filled
      />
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
              left: `${layer.placement.value.x}px`,
              top: `${layer.placement.value.y}px`,
              width: `${layer.placement.value.width}px`,
              maxHeight: `${layer.placement.value.maxHeight}px`,
              transformOrigin: layer.placement.value.flip ? 'bottom left' : 'top left',
            }"
            @keydown="key"
          >
            <CalendarGrid
              ref="grid"
              v-model:view="view"
              v-model:focus-day="focusDay"
              :selected="modelValue || undefined"
              :min="min"
              :today="today"
              :region="region"
              @select="pick"
            />
            <footer
              ><NebulaButton size="sm" variant="bordered" @click="pick(today)">{{ i18n.t('nebula.datepicker.today') }}</NebulaButton
              ><NebulaButton v-if="modelValue" size="sm" variant="bordered" icon="close" @click="clear">{{
                i18n.t('nebula.datepicker.clear')
              }}</NebulaButton></footer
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
  text-align: left;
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
footer {
  display: flex;
  justify-content: space-between;
  margin-top: var(--sp-4);
}
</style>
