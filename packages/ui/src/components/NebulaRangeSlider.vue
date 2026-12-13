<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { useI18n } from '../utils/i18n'
import { formatNumber } from '../utils/region'
import {
  buildMarks,
  keyToValue,
  moveThumb,
  nearestThumb,
  normalizePair,
  precisionOf,
  resolveMax,
  snapToStep,
  toPercent,
  type Pair,
  type SliderMarks,
  type Thumb,
} from '../utils/slider'
import { useSliderDrag } from '../utils/useSliderDrag'

const props = withDefaults(
  defineProps<{
    label: string
    modelValue?: [number, number]
    min?: number
    max?: number
    step?: number
    minGap?: number
    marks?: SliderMarks
    showValue?: boolean
    disabled?: boolean
    region?: string
  }>(),
  { modelValue: () => [0, 100], min: 0, max: 100, step: 1, minGap: 0 },
)
const emit = defineEmits<{ 'update:modelValue': [v: [number, number]]; change: [v: [number, number]] }>()

const i18n = useI18n()
const labelId = useId()
const loId = useId()
const hiId = useId()
const lane = ref<HTMLElement | null>(null)
const thumbs = ref<Record<Thumb, HTMLElement | null>>({ lo: null, hi: null })

const top = computed(() => resolveMax(props.min, props.max))
const pair = computed<Pair>(() => normalizePair(props.modelValue, props.min, props.max, props.minGap))
const percents = computed(() => ({ lo: toPercent(pair.value[0], props.min, props.max), hi: toPercent(pair.value[1], props.min, props.max) }))
const show = (value: number): string => formatNumber(value, { maximumFractionDigits: precisionOf(props.min, props.step) }, { region: props.region })
const shown = computed(() => `${show(pair.value[0])} – ${show(pair.value[1])}`)
const markList = computed(() =>
  buildMarks(props.marks, props.min, props.max, props.step).map((mark) => ({ ...mark, percent: toPercent(mark.value, props.min, props.max) })),
)
const hasLabels = computed(() => markList.value.some((mark) => mark.label !== undefined))
const loOnTop = computed(() => percents.value.lo > 50)

const valueText = (value: number): string => i18n.t('nebula.rangeslider.valueText', { value: show(value), min: show(props.min), max: show(top.value) })
const thumbLabel = (thumb: Thumb): string => i18n.t(thumb === 'lo' ? 'nebula.rangeslider.minLabel' : 'nebula.rangeslider.maxLabel', { label: props.label })
const limits = (thumb: Thumb): [number, number] =>
  thumb === 'lo' ? [props.min, Math.max(props.min, pair.value[1] - props.minGap)] : [Math.min(top.value, pair.value[0] + props.minGap), top.value]

let latest: Pair = [0, 0]
let active: Thumb = 'lo'

function apply(thumb: Thumb, value: number | null): void {
  if (value === null || props.disabled) return
  const next = moveThumb(pair.value, thumb, value, props.min, props.max, props.minGap)
  latest = next
  if (next[0] !== pair.value[0] || next[1] !== pair.value[1]) emit('update:modelValue', next)
}

const drag = useSliderDrag(lane, () => ({ min: props.min, max: props.max, step: props.step }), {
  move: (value) => apply(active, value),
  end: () => emit('change', latest),
})

function startDrag(thumb: Thumb, event: PointerEvent): void {
  active = thumb
  latest = pair.value
  drag.start(event)
  thumbs.value[thumb]?.focus()
}

function onTrackDown(event: PointerEvent): void {
  if (props.disabled) return
  const value = drag.valueAt(event.clientX)
  if (value === null) return
  startDrag(nearestThumb(value, pair.value), event)
  apply(active, value)
}

function onThumbDown(thumb: Thumb, event: PointerEvent): void {
  if (props.disabled) return
  startDrag(thumb, event)
}

function pick(value: number): void {
  if (props.disabled) return
  const target = snapToStep(value, props.min, props.max, props.step)
  const thumb = nearestThumb(target, pair.value)
  apply(thumb, target)
  emit('change', latest)
}

function onKeydown(event: KeyboardEvent, thumb: Thumb): void {
  if (props.disabled) return
  const next = keyToValue(event.key, thumb === 'lo' ? pair.value[0] : pair.value[1], props.min, props.max, props.step)
  if (next === null) return
  event.preventDefault()
  apply(thumb, next)
  emit('change', latest)
}
</script>

<template>
  <div class="sl" :class="{ 'is-disabled': disabled, 'has-labels': hasLabels }">
    <div class="sl-head">
      <span :id="labelId" class="sl-label">{{ label }}</span>
      <output v-if="showValue" class="sl-value n-num" :for="`${loId} ${hiId}`">{{ shown }}</output>
    </div>
    <div class="sl-track" @pointerdown="onTrackDown">
      <div ref="lane" class="sl-lane">
        <div class="sl-rail"><div class="sl-fill" :style="{ left: `${percents.lo}%`, width: `${percents.hi - percents.lo}%` }" /></div>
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
          :id="loId"
          :ref="(element) => (thumbs.lo = element as HTMLElement | null)"
          class="sl-thumb"
          :class="{ 'is-top': loOnTop }"
          role="slider"
          aria-orientation="horizontal"
          :tabindex="disabled ? -1 : 0"
          :aria-label="thumbLabel('lo')"
          :aria-valuemin="limits('lo')[0]"
          :aria-valuemax="limits('lo')[1]"
          :aria-valuenow="pair[0]"
          :aria-valuetext="valueText(pair[0])"
          :aria-disabled="disabled || undefined"
          :style="{ left: `${percents.lo}%` }"
          @keydown="onKeydown($event, 'lo')"
          @pointerdown.stop.prevent="onThumbDown('lo', $event)"
        />
        <div
          :id="hiId"
          :ref="(element) => (thumbs.hi = element as HTMLElement | null)"
          class="sl-thumb"
          role="slider"
          aria-orientation="horizontal"
          :tabindex="disabled ? -1 : 0"
          :aria-label="thumbLabel('hi')"
          :aria-valuemin="limits('hi')[0]"
          :aria-valuemax="limits('hi')[1]"
          :aria-valuenow="pair[1]"
          :aria-valuetext="valueText(pair[1])"
          :aria-disabled="disabled || undefined"
          :style="{ left: `${percents.hi}%` }"
          @keydown="onKeydown($event, 'hi')"
          @pointerdown.stop.prevent="onThumbDown('hi', $event)"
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
  position: absolute;
  top: 0;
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
.sl-thumb.is-top {
  z-index: 1;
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
