<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { useI18n } from '../utils/i18n'
import { formatNumber } from '../utils/region'
import { clamp } from '../utils/number'
import { buildMarks, keyToValue, precisionOf, resolveMax, snapToStep, toPercent, type SliderMarks } from '../utils/slider'
import { useSliderDrag } from '../utils/useSliderDrag'

const props = withDefaults(
  defineProps<{
    label: string
    modelValue?: number
    min?: number
    max?: number
    step?: number
    marks?: SliderMarks
    showValue?: boolean
    disabled?: boolean
    region?: string
  }>(),
  { modelValue: 0, min: 0, max: 100, step: 1 },
)
const emit = defineEmits<{ 'update:modelValue': [v: number]; change: [v: number] }>()

const i18n = useI18n()
const labelId = useId()
const thumbId = useId()
const lane = ref<HTMLElement | null>(null)
const thumb = ref<HTMLElement | null>(null)

const top = computed(() => resolveMax(props.min, props.max))
const current = computed(() => clamp(Number.isFinite(props.modelValue) ? props.modelValue : props.min, props.min, top.value))
const percent = computed(() => toPercent(current.value, props.min, props.max))
const show = (value: number): string => formatNumber(value, { maximumFractionDigits: precisionOf(props.min, props.step) }, { region: props.region })
const shown = computed(() => show(current.value))
const valueText = computed(() => i18n.t('nebula.slider.valueText', { value: shown.value, min: show(props.min), max: show(top.value) }))
const markList = computed(() =>
  buildMarks(props.marks, props.min, props.max, props.step).map((mark) => ({ ...mark, percent: toPercent(mark.value, props.min, props.max) })),
)
const hasLabels = computed(() => markList.value.some((mark) => mark.label !== undefined))

let latest = 0
function apply(value: number | null): void {
  if (value === null || props.disabled) return
  latest = value
  if (value !== current.value) emit('update:modelValue', value)
}

const drag = useSliderDrag(lane, () => ({ min: props.min, max: props.max, step: props.step }), {
  move: (value) => apply(value),
  end: () => emit('change', latest),
})

function startDrag(event: PointerEvent): void {
  latest = current.value
  drag.start(event)
}

function onTrackDown(event: PointerEvent): void {
  if (props.disabled) return
  startDrag(event)
  apply(drag.valueAt(event.clientX))
  thumb.value?.focus()
}

function onThumbDown(event: PointerEvent): void {
  if (props.disabled) return
  startDrag(event)
  thumb.value?.focus()
}

function pick(value: number): void {
  if (props.disabled) return
  const next = snapToStep(value, props.min, props.max, props.step)
  apply(next)
  emit('change', next)
}

function onKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  const next = keyToValue(event.key, current.value, props.min, props.max, props.step)
  if (next === null) return
  event.preventDefault()
  apply(next)
  emit('change', next)
}
</script>

<template>
  <div class="sl" :class="{ 'is-disabled': disabled, 'has-labels': hasLabels }">
    <div class="sl-head">
      <span :id="labelId" class="sl-label">{{ label }}</span>
      <output v-if="showValue" class="sl-value n-num" :for="thumbId">{{ shown }}</output>
    </div>
    <div class="sl-track" @pointerdown="onTrackDown">
      <div ref="lane" class="sl-lane">
        <div class="sl-rail"><div class="sl-fill" :style="{ width: `${percent}%` }" /></div>
        <span
          v-for="mark in markList"
          :key="mark.value"
          class="sl-mark"
          :style="{ left: `${mark.percent}%` }"
          aria-hidden="true"
          @pointerdown.stop
          @click="pick(mark.value)"
        >
          <i class="sl-tick" />
          <span v-if="mark.label !== undefined" class="sl-mark-label n-num">{{ mark.label }}</span>
        </span>
        <div
          :id="thumbId"
          ref="thumb"
          class="sl-thumb"
          role="slider"
          aria-orientation="horizontal"
          :tabindex="disabled ? -1 : 0"
          :aria-labelledby="labelId"
          :aria-valuemin="min"
          :aria-valuemax="top"
          :aria-valuenow="current"
          :aria-valuetext="valueText"
          :aria-disabled="disabled || undefined"
          :style="{ left: `${percent}%` }"
          @keydown="onKeydown"
          @pointerdown.stop.prevent="onThumbDown"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.sl {
  user-select: none;
  --sl-thumb: max(var(--tap), calc(var(--h-control) * 0.55));
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  color: var(--text);
}
.sl-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--sp-3);
}
.sl-label {
  font-size: var(--fs-md);
  font-weight: var(--fw-medium);
}
.sl-value {
  font-size: var(--fs-md);
  color: var(--text);
}
.sl-track {
  position: relative;
  height: var(--sl-thumb);
  padding: 0 calc(var(--sl-thumb) / 2);
  touch-action: none;
  cursor: pointer;
}
.sl.has-labels .sl-track {
  margin-bottom: var(--sp-7);
}
.sl-lane {
  position: relative;
  height: 100%;
}
.sl-rail {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: var(--sp-2);
  transform: translateY(-50%);
  border-radius: var(--r-pill);
  color: var(--link);
  background: var(--card-sunken);
  box-shadow: var(--ring-control);
  overflow: hidden;
}
.sl-fill {
  height: 100%;
  border-radius: var(--r-pill);
  background: var(--link);
}
.sl-mark {
  position: absolute;
  top: 50%;
  width: var(--tap);
  height: var(--tap);
  transform: translate(-50%, -50%);
  display: grid;
  place-items: center;
  cursor: pointer;
}
.sl-tick {
  display: block;
  width: calc(var(--sp-1) * 0.75);
  height: calc(var(--sp-1) * 0.75);
  border-radius: var(--r-pill);
  background: var(--text-2);
}
.sl-mark-label {
  position: absolute;
  top: calc(100% + var(--sp-3));
  left: 50%;
  transform: translateX(-50%);
  font-size: var(--fs-xs);
  color: var(--text-2);
  white-space: nowrap;
  text-align: center;
}
.sl-thumb {
  position: absolute;
  top: 50%;
  width: var(--sl-thumb);
  height: var(--sl-thumb);
  transform: translate(-50%, -50%);
  border-radius: var(--r-pill);
  color: var(--link);
  background: var(--surface);
  box-shadow: var(--elev-2), var(--ring-control);
  cursor: grab;
  transition: box-shadow var(--dur);
}
.sl-thumb:hover {
  box-shadow: var(--elev-2-hover), var(--ring-control);
}
.sl-thumb:focus-visible {
  box-shadow:
    0 0 0 calc(var(--focus-off) + var(--focus-w) + var(--sp-1)) var(--surface),
    var(--ring-control);
  outline-color: var(--link-strong);
}
.sl-thumb:active {
  cursor: grabbing;
  box-shadow: var(--inset), var(--ring-control);
}
.sl.is-disabled .sl-label,
.sl.is-disabled .sl-value,
.sl.is-disabled .sl-mark-label {
  color: var(--text-3);
}
.sl.is-disabled .sl-rail,
.sl.is-disabled .sl-thumb,
.sl.is-disabled .sl-tick {
  opacity: var(--op-disabled);
}
.sl.is-disabled .sl-track,
.sl.is-disabled .sl-mark,
.sl.is-disabled .sl-thumb {
  cursor: not-allowed;
}
.sl.is-disabled .sl-thumb {
  box-shadow: var(--elev-1), var(--ring-control);
}
</style>
