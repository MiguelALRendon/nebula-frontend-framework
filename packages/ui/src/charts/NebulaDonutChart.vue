<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { isFiniteNumber } from '../utils/chartScale'
import { seriesColor } from '../utils/chartPalette'
import { useI18n } from '../utils/i18n'
import { formatNumber } from '../utils/region'
import { useChartWarning } from '../utils/useChartWarning'
import { useRovingMarks } from '../utils/useRovingMarks'

const i18n = useI18n()
const uid = useId()
const RADIUS = 54
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const SEGMENT_GAP = 5
const STAGGER_MS = 120
const props = defineProps<{ items: { label: string; value: number; color?: string }[]; center?: string; sub?: string; size?: number }>()
const list = computed(() => (Array.isArray(props.items) ? props.items : []))
const isValid = (value: unknown): value is number => isFiniteNumber(value) && value >= 0
const amounts = computed(() => list.value.map((item) => (isValid(item.value) ? item.value : 0)))
useChartWarning(() => list.value.some((item) => !isValid(item.value)), 'nebula.chart.invalidValues')
const total = computed(() => amounts.value.reduce((a, b) => a + b, 0))
const segs = computed(() => {
  let acc = 0
  return list.value.map((it, index) => {
    const len = total.value > 0 ? (amounts.value[index] / total.value) * CIRCUMFERENCE : 0
    const s = { label: it.label, color: seriesColor(index, it.color), len, off: -acc, drawn: amounts.value[index] > 0, id: `${uid}-${index}` }
    acc += len
    return s
  })
})
const hov = ref<number | null>(null)
const shown = computed(() =>
  list.value.map((item, index) => ({
    label: item.label,
    value: isValid(item.value) ? formatNumber(amounts.value[index]) : i18n.t('nebula.chart.invalid'),
  })),
)
const focused = computed(() => (hov.value !== null ? shown.value[hov.value] : undefined))
const frame = computed(() => (isFiniteNumber(props.size) && props.size > 0 ? `${props.size}px` : 'var(--donut-size)'))
const roving = useRovingMarks(() => segs.value.filter((seg) => seg.drawn).map((seg) => seg.id))
const focusSeg = (id: string, index: number) => {
  roving.onFocus(id)
  hov.value = index
}
</script>

<template>
  <div class="donut">
    <svg
      :ref="(element) => (roving.root.value = element as unknown as HTMLElement | null)"
      viewBox="0 0 140 140"
      :style="{ width: frame }"
      role="group"
      :aria-label="i18n.t('nebula.chart.donutLabel', { items: shown.map((i) => `${i.label} ${i.value}`).join(', ') })"
      @keydown="roving.onKeydown"
    >
      <circle cx="70" cy="70" :r="RADIUS" class="track" />
      <template v-for="(s, i) in segs" :key="s.label + i">
        <circle
          v-if="s.drawn"
          cx="70"
          cy="70"
          :r="RADIUS"
          class="seg"
          :class="{ dim: hov !== null && hov !== i, on: hov === i }"
          role="img"
          :data-mark="s.id"
          :tabindex="roving.tabbable.value === s.id ? 0 : -1"
          :aria-label="`${s.label}: ${shown[i].value}`"
          :stroke="s.color"
          :stroke-dasharray="`${Math.max(s.len - SEGMENT_GAP, 0)} ${CIRCUMFERENCE}`"
          :stroke-dashoffset="s.off"
          :style="{ animationDelay: i * STAGGER_MS + 'ms' }"
          @focus="focusSeg(s.id, i)"
          @blur="hov = null"
          @pointerenter="hov = i"
          @pointerleave="hov = null"
        />
      </template>
      <text x="70" y="68" text-anchor="middle" class="big">{{ focused ? focused.value : center }}</text>
      <text x="70" y="86" text-anchor="middle" class="sub">{{ focused ? focused.label : sub }}</text>
    </svg>
    <ul class="leg">
      <li v-for="(s, i) in shown" :key="s.label + i" @pointerenter="hov = i" @pointerleave="hov = null"
        ><i :style="{ background: segs[i].color }" /><span>{{ s.label }}</span
        ><b class="n-num">{{ s.value }}</b></li
      >
    </ul>
  </div>
</template>

<style scoped>
.donut {
  display: flex;
  align-items: center;
  gap: var(--sp-6);
  flex-wrap: wrap;
  justify-content: center;
}
svg {
  max-width: 100%;
  height: auto;
}
.track {
  fill: none;
  stroke: var(--card-sunken);
  stroke-width: var(--donut-stroke);
}
.seg {
  fill: none;
  stroke-width: var(--donut-stroke);
  stroke-linecap: round;
  transform: rotate(-90deg);
  transform-origin: 70px 70px;
  transition:
    opacity var(--dur),
    stroke-width var(--dur-spring) var(--ease-spring);
  animation: seg-in var(--dur-draw) var(--ease-out) both;
  cursor: pointer;
}
.seg:hover,
.seg.on {
  stroke-width: var(--donut-stroke-hover);
}
.seg:focus-visible {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
.dim {
  opacity: var(--op-disabled-cell);
}
@keyframes seg-in {
  from {
    stroke-dasharray: 0 400;
    opacity: 0;
  }
}
.big {
  font-family: var(--font-display);
  font-weight: var(--fw-bold);
  font-size: var(--fs-xl);
  fill: var(--text);
}
.sub {
  font-size: var(--fs-2xs);
  fill: var(--text-3);
}
.leg {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  font-size: var(--fs-sm);
  min-width: calc(var(--h-control) * 3);
}
.leg li {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
}
.leg span {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--text-2);
}
i {
  flex: none;
  width: var(--sp-3);
  height: var(--sp-3);
  border-radius: 50%;
}
</style>
