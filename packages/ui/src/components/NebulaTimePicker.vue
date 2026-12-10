<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import NIcon from './NIcon.vue'
import TimeColumns from './internal/TimeColumns.vue'
import { isTimeDisabled, normalizeTime, pad2, snapTimeToStep, splitTime } from '../utils/calendar'
import { useI18n } from '../utils/i18n'
import { usePopoverLayer } from '../utils/popoverLayer'
import { formatDate } from '../utils/region'

const props = withDefaults(defineProps<{
  label: string
  modelValue?: string
  minuteStep?: number
  min?: string
  max?: string
  region?: string
  disabled?: boolean
}>(), { modelValue: '', minuteStep: 1 })
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const i18n = useI18n()
const id = useId()
const dialogId = useId()
const messageId = useId()
const problem = ref<'invalid' | 'outOfRange' | null>(null)
const input = ref<HTMLInputElement | null>(null)
const pop = ref<HTMLElement | null>(null)
const draft = ref<string | null>(null)
const hour = ref<number | null>(null)
const minute = ref<number | null>(null)
const fieldBox = ref<HTMLElement | null>(null)
const layer = usePopoverLayer(input, pop, 240, { field: fieldBox })

const shown = computed(() => {
  const parts = splitTime(props.modelValue)
  if (!parts) return ''
  return formatDate(new Date(2000, 0, 1, parts.hour, parts.minute), { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }, { region: props.region, lang: i18n.locale })
})
const text = computed(() => draft.value ?? shown.value)

function commitText(): void {
  if (draft.value === null) return
  const raw = draft.value
  draft.value = null
  if (raw.trim() === '') {
    problem.value = null
    if (props.modelValue !== '') emit('update:modelValue', '')
    return
  }
  const normalized = normalizeTime(raw)
  if (normalized === null) {
    problem.value = 'invalid'
    return
  }
  const snapped = snapTimeToStep(normalized, props.minuteStep)
  if (isTimeDisabled(snapped, props.min, props.max)) {
    problem.value = 'outOfRange'
    return
  }
  problem.value = null
  if (snapped !== props.modelValue) emit('update:modelValue', snapped)
}

function commitPicker(): void {
  if (hour.value === null) {
    layer.hide()
    return
  }
  const value = `${pad2(hour.value)}:${pad2(minute.value ?? 0)}`
  if (!isTimeDisabled(value, props.min, props.max) && value !== props.modelValue) emit('update:modelValue', value)
  problem.value = null
  layer.hide()
}

async function open(): Promise<void> {
  if (props.disabled || layer.open.value) return
  const parts = splitTime(snapTimeToStep(props.modelValue, props.minuteStep))
  hour.value = parts?.hour ?? null
  minute.value = parts?.minute ?? null
  await layer.show()
  pop.value?.querySelector<HTMLElement>('[role=option][tabindex="0"]')?.focus()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter') commitText()
  else if (event.key === 'ArrowDown') {
    event.preventDefault()
    void open()
  }
}

function onDialogKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    layer.hide()
  } else if (event.key === 'Tab') {
    const stops = [...(pop.value?.querySelectorAll<HTMLElement>('[role=option][tabindex="0"]') ?? [])]
    const index = stops.indexOf(document.activeElement as HTMLElement)
    const next = event.shiftKey ? index - 1 : index + 1
    event.preventDefault()
    stops[(next + stops.length) % stops.length]?.focus()
  }
}

function onHour(value: number): void {
  hour.value = value
  if (minute.value === null) minute.value = 0
}
</script>

<template>
  <div class="tp" :class="{ 'is-disabled': disabled, 'is-open': layer.open.value, 'is-error': !!problem }">
    <label :for="id" class="tp-label">{{ label }}</label>
    <div ref="fieldBox" class="tp-field">
      <input
        :id="id"
        ref="input"
        class="tp-input"
        type="text"
        role="combobox"
        inputmode="numeric"
        autocomplete="off"
        aria-haspopup="dialog"
        :aria-expanded="layer.open.value"
        :aria-controls="layer.open.value ? dialogId : undefined"
        :aria-invalid="problem ? 'true' : undefined"
        :aria-describedby="problem ? messageId : undefined"
        :value="text"
        :placeholder="i18n.t('nebula.timepicker.placeholder')"
        :disabled="disabled"
        @input="draft = ($event.target as HTMLInputElement).value; problem = null"
        @blur="commitText"
        @keydown="onKeydown"
      />
      <button class="tp-open" type="button" tabindex="-1" :aria-label="i18n.t('nebula.timepicker.open')" :disabled="disabled" @click="layer.open.value ? layer.hide() : open()">
        <NIcon name="clock" :size="18" />
      </button>
    </div>
    <p v-if="problem" :id="messageId" class="tp-msg" role="alert"><NIcon name="error" :size="16" />{{ i18n.t(`nebula.timepicker.${problem}`) }}</p>
    <Teleport to="body">
      <div
        v-if="layer.open.value"
        :id="dialogId"
        ref="pop"
        class="glass tp-pop"
        role="dialog"
        tabindex="-1"
        :aria-label="i18n.t('nebula.timepicker.dialog')"
        :style="{ left: `${layer.placement.value.x}px`, top: `${layer.placement.value.y}px`, maxHeight: `${layer.placement.value.maxHeight}px` }"
        @keydown="onDialogKeydown"
      >
        <TimeColumns :hour="hour" :minute="minute" :minute-step="minuteStep" :min="min" :max="max" @update:hour="onHour" @update:minute="minute = $event" @confirm="commitPicker" />
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.tp { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.tp-label { padding-left: var(--sp-4); font-size: var(--fs-sm); font-weight: var(--fw-strong); color: var(--text-2); }
.tp-field { display: flex; align-items: center; gap: var(--sp-2); min-height: var(--h-control); padding: 0 var(--sp-2) 0 var(--sp-4); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--inset), var(--ring-primary); }
.tp-field:has(.tp-input:focus-visible) { outline: var(--focus-w) solid var(--focus); outline-offset: var(--focus-off); }
.tp-input { flex: 1; min-width: 0; height: calc(var(--h-control) - var(--sp-1)); border: 0; outline: 0; background: transparent; font-size: var(--fs-md); color: var(--text); font-variant-numeric: tabular-nums; }
.tp-input::placeholder { color: var(--text-2); }
.tp-input:disabled { cursor: not-allowed; }
.tp-open { flex: none; display: inline-grid; place-items: center; min-width: var(--tap); min-height: var(--tap); width: calc(var(--h-control) - var(--sp-2)); height: calc(var(--h-control) - var(--sp-2)); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--elev-2), var(--ring-primary); color: var(--text); transition: box-shadow var(--dur); }
.tp-open:hover:not(:disabled) { box-shadow: var(--elev-2-hover), var(--ring-primary); }
.tp-open:disabled { opacity: var(--op-disabled); cursor: not-allowed; }
.tp-msg { display: flex; align-items: center; gap: var(--sp-2); padding-left: var(--sp-4); font-size: var(--fs-xs); font-weight: var(--fw-medium); color: var(--error-fg); }
.tp-msg .n-icon { color: var(--error-ic); }
.tp.is-error .tp-field { box-shadow: var(--inset), var(--ring-error); }
.tp.is-disabled .tp-label { color: var(--text-3); }
.tp.is-disabled .tp-field { opacity: var(--op-disabled); cursor: not-allowed; }
.tp-pop { position: fixed; z-index: var(--z-popover); overflow-y: auto; padding: var(--sp-4); border-radius: var(--r-card); outline: 0; background: var(--glass-bg-strong); }
</style>
