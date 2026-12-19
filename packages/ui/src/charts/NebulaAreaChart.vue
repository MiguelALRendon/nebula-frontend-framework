<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { isFiniteNumber, linearScale, niceTicks, labelStep } from '../utils/chartScale'
import { seriesColor } from '../utils/chartPalette'
import { formatList } from '../utils/chartFormat'
import { useI18n } from '../utils/i18n'
import { clamp } from '../utils/number'
import { formatNumber } from '../utils/region'
import { useTokenSize } from '../utils/useTokenSize'

type Series = { name: string; data: number[]; tone?: 'a' | 'b' }

const W = 600
const padL = 34
const padR = 10
const padT = 14
const padB = 26
const DEFAULT_HEIGHT = 220
const TICK_COUNT = 3
const DOT_RADIUS = 6
const MARK_RADIUS = 4
const props = withDefaults(defineProps<{ labels: string[]; series: Series[]; height?: number; unit?: string }>(), { unit: '' })
const id = useId()
const tokenHeight = useTokenSize('--chart-area-h', DEFAULT_HEIGHT)
const H = computed(() => (isFiniteNumber(props.height) && props.height > 0 ? props.height : tokenHeight.value))
const labelList = computed(() => (Array.isArray(props.labels) ? props.labels : []))
const i18n = useI18n()
const seriesList = computed(() => (Array.isArray(props.series) ? props.series : []))
const points = (s: Series): (number | null)[] => labelList.value.map((_, i) => (isFiniteNumber(s.data?.[i]) ? s.data[i] : null))
const cleaned = computed(() => seriesList.value.map(points))
const ticks = computed(() => {
  const all = cleaned.value.flat().filter((v): v is number => v !== null)
  return niceTicks(Math.min(0, ...all), Math.max(0, ...all), TICK_COUNT)
})
const y = computed(() => linearScale([ticks.value[0], ticks.value[ticks.value.length - 1]], [H.value - padB, padT]))
const count = computed(() => labelList.value.length)
const x = (i: number) => (count.value <= 1 ? (padL + W - padR) / 2 : padL + (i * (W - padL - padR)) / (count.value - 1))
const runs = (d: (number | null)[]): { x: number; v: number }[][] => {
  const out: { x: number; v: number }[][] = []
  let run: { x: number; v: number }[] = []
  d.forEach((v, i) => {
    if (v === null) {
      if (run.length) out.push(run)
      run = []
    } else run.push({ x: x(i), v })
  })
  if (run.length) out.push(run)
  return out
}
const curve = (run: { x: number; v: number }[]): string =>
  run
    .map((p, i) => {
      if (i === 0) return `M${p.x},${y.value(p.v)}`
      const cx = (run[i - 1].x + p.x) / 2
      return `C${cx},${y.value(run[i - 1].v)} ${cx},${y.value(p.v)} ${p.x},${y.value(p.v)}`
    })
    .join(' ')
const singles = (d: (number | null)[]): { x: number; v: number }[] =>
  runs(d)
    .filter((run) => run.length === 1)
    .map((run) => run[0])
const linePath = (d: (number | null)[]): string => runs(d).map(curve).join(' ')
const areaPath = (d: (number | null)[]): string =>
  runs(d)
    .map((run) => `${curve(run)} L${run[run.length - 1].x},${H.value - padB} L${run[0].x},${H.value - padB} Z`)
    .join(' ')
const hover = ref<number | null>(null)
const shownLabel = (i: number): boolean => i % labelStep((W - padL - padR) / Math.max(1, count.value - 1)) === 0
function move(e: PointerEvent) {
  const r = (e.currentTarget as SVGElement).getBoundingClientRect()
  if (count.value === 0 || !r.width) return
  const px = ((e.clientX - r.left) / r.width) * W
  const raw = count.value === 1 ? 0 : Math.round(((px - padL) / (W - padL - padR)) * (count.value - 1))
  hover.value = clamp(raw, 0, count.value - 1)
}
const valueAt = (i: number, index: number): string => {
  const v = cleaned.value[i][index]
  return v === null ? '—' : `${formatNumber(v)}${props.unit}`
}
const summary = computed(() =>
  labelList.value.map((label, index) => `${label}: ${seriesList.value.map((s, i) => `${s.name} ${valueAt(i, index)}`).join(', ')}`).join('. '),
)
const KEY_STEP: Record<string, (current: number, last: number) => number> = {
  ArrowLeft: (current) => current - 1,
  ArrowRight: (current) => current + 1,
  Home: () => 0,
  End: (_, last) => last,
}
function step(event: KeyboardEvent) {
  const move = KEY_STEP[event.key]
  if (!move || count.value === 0) return
  event.preventDefault()
  hover.value = clamp(move(hover.value ?? (event.key === 'ArrowLeft' ? count.value : -1), count.value - 1), 0, count.value - 1)
}
</script>

<template>
  <div class="chart">
    <svg
      :viewBox="`0 0 ${W} ${H}`"
      role="img"
      :aria-label="
        i18n.t('nebula.chart.areaLabel', {
          series: formatList(
            seriesList.map((s) => s.name),
            i18n.locale,
          ),
        })
      "
      :aria-describedby="`${id}-summary`"
      tabindex="0"
      @pointermove="move"
      @pointerleave="hover = null"
      @blur="hover = null"
      @keydown="step"
    >
      <defs>
        <linearGradient v-for="(s, i) in seriesList" :id="`${id}g${i}`" :key="i" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" :stop-color="seriesColor(i)" class="stop-top" />
          <stop offset="1" :stop-color="seriesColor(i)" class="stop-bottom" />
        </linearGradient>
      </defs>
      <g v-for="t in ticks" :key="t">
        <line :x1="padL" :x2="W - padR" :y1="y(t)" :y2="y(t)" class="grid" />
        <text :x="padL - 8" :y="y(t) + 4" class="tick n-num" text-anchor="end">{{ formatNumber(t) }}</text>
      </g>
      <template v-for="(l, i) in labelList" :key="l + i">
        <text v-if="shownLabel(i)" :x="x(i)" :y="H - 6" class="tick" text-anchor="middle" :class="{ on: hover === i }">{{ l }}</text>
      </template>
      <template v-for="(s, i) in seriesList" :key="s.name + i">
        <path :d="areaPath(cleaned[i])" :fill="`url(#${id}g${i})`" class="area" />
        <path :d="linePath(cleaned[i])" class="line" :style="{ '--c': seriesColor(i) }" pathLength="1" />
        <circle v-for="p in singles(cleaned[i])" :key="p.x" :cx="p.x" :cy="y(p.v)" :r="MARK_RADIUS" class="mark" :style="{ '--c': seriesColor(i) }" />
      </template>
      <g v-if="hover !== null">
        <line :x1="x(hover)" :x2="x(hover)" :y1="padT" :y2="H - padB" class="cursor" />
        <template v-for="(s, i) in seriesList" :key="i">
          <circle
            v-if="cleaned[i][hover] !== null"
            :cx="x(hover)"
            :cy="y(cleaned[i][hover] as number)"
            :r="DOT_RADIUS"
            class="dot"
            :style="{ '--c': seriesColor(i) }"
          />
        </template>
      </g>
    </svg>
    <p :id="`${id}-summary`" class="sr-only">{{ summary }}</p>
    <div v-if="hover !== null" class="glass tip" :style="{ left: (x(hover) / W) * 100 + '%' }">
      <strong>{{ labelList[hover] }}</strong>
      <span v-for="(s, i) in seriesList" :key="i"
        ><i :style="{ '--c': seriesColor(i) }" />{{ s.name }}: <b class="n-num">{{ valueAt(i, hover) }}</b></span
      >
    </div>
    <ul class="legend"
      ><li v-for="(s, i) in seriesList" :key="s.name + i"><i :style="{ '--c': seriesColor(i) }" />{{ s.name }}</li></ul
    >
  </div>
</template>

<style scoped>
.chart {
  position: relative;
}
svg {
  width: 100%;
  height: auto;
  display: block;
  touch-action: pan-y;
}
.grid {
  stroke: var(--divider);
  stroke-width: 1;
  stroke-dasharray: var(--dash-grid);
}
.tick {
  fill: var(--text-3);
  font-size: var(--fs-2xs);
  font-family: var(--font-ui);
}
.tick.on {
  fill: var(--text);
  font-weight: var(--fw-heavy);
}
.line {
  fill: none;
  stroke: var(--c);
  stroke-width: var(--stroke-line);
  stroke-linecap: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw var(--dur-draw) var(--ease-out) forwards;
}
.area {
  opacity: 0;
  animation: fade-in var(--dur-reveal) var(--dur-pop) var(--ease-out) forwards;
}
.cursor {
  stroke: var(--text-3);
  stroke-width: 1;
  stroke-dasharray: var(--dash-cursor);
}
.dot {
  fill: var(--card);
  stroke: var(--c);
  stroke-width: var(--stroke-line);
}
.mark {
  fill: var(--c);
}
.stop-top {
  stop-opacity: var(--fill-top);
}
.stop-bottom {
  stop-opacity: 0;
}
.tip {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  padding: var(--sp-3) var(--sp-4);
  border-radius: var(--r-sm);
  font-size: var(--fs-xs);
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
  pointer-events: none;
  white-space: nowrap;
}
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-5);
  justify-content: center;
  font-size: var(--fs-sm);
  color: var(--text-2);
  margin-top: var(--sp-2);
}
.legend li,
.tip span {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
}
.tip b {
  display: inline-block;
  min-width: calc(var(--sp-6) * 2);
}
i {
  width: var(--sp-3);
  height: var(--sp-3);
  border-radius: 50%;
  display: inline-block;
  background: var(--c);
}
</style>
