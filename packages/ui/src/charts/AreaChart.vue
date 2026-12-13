<script setup lang="ts">
import { computed, ref, useId } from 'vue'

const props = withDefaults(defineProps<{ labels: string[]; series: { name: string; data: number[]; tone?: 'a' | 'b' }[]; height?: number; unit?: string }>(), {
  height: 220,
  unit: '',
})
const id = useId()
const W = 600,
  padL = 34,
  padR = 10,
  padT = 14,
  padB = 26
const max = computed(() => {
  const m = Math.max(...props.series.flatMap((s) => s.data))
  return Math.ceil(m / 10) * 10
})
const x = (i: number) => padL + (i * (W - padL - padR)) / (props.labels.length - 1)
const y = (v: number) => padT + (1 - v / max.value) * (props.height - padT - padB)
function path(d: number[]) {
  return d
    .map((v, i) => {
      if (i === 0) return `M${x(0)},${y(v)}`
      const cx = (x(i - 1) + x(i)) / 2
      return `C${cx},${y(d[i - 1])} ${cx},${y(v)} ${x(i)},${y(v)}`
    })
    .join(' ')
}
const area = (d: number[]) => `${path(d)} L${x(d.length - 1)},${props.height - padB} L${x(0)},${props.height - padB} Z`
const hover = ref<number | null>(null)
const ticks = computed(() => [0, 0.5, 1].map((t) => Math.round(max.value * t)))
function move(e: PointerEvent) {
  const r = (e.currentTarget as SVGElement).getBoundingClientRect()
  const px = ((e.clientX - r.left) / r.width) * W
  hover.value = Math.max(0, Math.min(props.labels.length - 1, Math.round(((px - padL) / (W - padL - padR)) * (props.labels.length - 1))))
}
</script>

<template>
  <div class="chart">
    <svg
      :viewBox="`0 0 ${W} ${height}`"
      role="img"
      :aria-label="`Gráfica de ${series.map((s) => s.name).join(' y ')}`"
      @pointermove="move"
      @pointerleave="hover = null"
    >
      <defs>
        <linearGradient v-for="(s, i) in series" :id="`${id}g${i}`" :key="i" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" :stop-color="i ? 'var(--s-600)' : 'var(--p-500)'" stop-opacity="0.38" />
          <stop offset="1" :stop-color="i ? 'var(--s-600)' : 'var(--p-500)'" stop-opacity="0" />
        </linearGradient>
      </defs>
      <g v-for="t in ticks" :key="t">
        <line :x1="padL" :x2="W - padR" :y1="y(t)" :y2="y(t)" class="grid" />
        <text :x="padL - 8" :y="y(t) + 4" class="tick" text-anchor="end">{{ t }}</text>
      </g>
      <text v-for="(l, i) in labels" :key="l" :x="x(i)" :y="height - 6" class="tick" text-anchor="middle" :class="{ on: hover === i }">{{ l }}</text>
      <template v-for="(s, i) in series" :key="s.name">
        <path :d="area(s.data)" :fill="`url(#${id}g${i})`" class="area" />
        <path :d="path(s.data)" class="line" :class="`l${i}`" pathLength="1" />
      </template>
      <g v-if="hover !== null">
        <line :x1="x(hover)" :x2="x(hover)" :y1="padT" :y2="height - padB" class="cursor" />
        <circle v-for="(s, i) in series" :key="i" :cx="x(hover)" :cy="y(s.data[hover])" r="6" class="dot" :class="`l${i}`" />
      </g>
    </svg>
    <div v-if="hover !== null" class="glass tip" :style="{ left: (x(hover) / W) * 100 + '%' }">
      <strong>{{ labels[hover] }}</strong>
      <span v-for="(s, i) in series" :key="i"
        ><i :class="`k${i}`" />{{ s.name }}: <b>{{ s.data[hover] }}{{ unit }}</b></span
      >
    </div>
    <ul class="legend"
      ><li v-for="(s, i) in series" :key="s.name"><i :class="`k${i}`" />{{ s.name }}</li></ul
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
  stroke-dasharray: 3 5;
}
.tick {
  fill: var(--text-3);
  font-size: 11px;
  font-family: var(--font-ui);
}
.tick.on {
  fill: var(--text);
  font-weight: var(--fw-heavy);
}
.line {
  fill: none;
  stroke-width: 3.5;
  stroke-linecap: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw 1.4s var(--ease-out) forwards;
}
.l0 {
  stroke: var(--p-500);
}
.l1 {
  stroke: var(--s-600);
}
[data-theme='dark'] .l1 {
  stroke: var(--info-em);
}
.area {
  opacity: 0;
  animation: fade-in 900ms 500ms var(--ease-out) forwards;
}
.cursor {
  stroke: var(--text-3);
  stroke-width: 1;
  stroke-dasharray: 3 3;
}
.dot {
  fill: var(--card);
  stroke-width: 3.5;
}
.dot.l0 {
  stroke: var(--p-500);
}
.dot.l1 {
  stroke: var(--s-600);
}
.tip {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  padding: 10px 14px;
  border-radius: var(--r-sm);
  font-size: var(--fs-xs);
  display: flex;
  flex-direction: column;
  gap: 3px;
  pointer-events: none;
  white-space: nowrap;
}
.legend {
  display: flex;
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
  gap: 6px;
}
i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}
.k0 {
  background: var(--p-500);
}
.k1 {
  background: var(--s-600);
}
[data-theme='dark'] .k1 {
  background: var(--info-em);
}
</style>
