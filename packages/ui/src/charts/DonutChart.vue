<script setup lang="ts">
import { computed, ref } from 'vue'
const props = defineProps<{ items: { label: string; value: number; color: string }[]; center?: string; sub?: string; size?: number }>()
const R = 54,
  C = 2 * Math.PI * R
const total = computed(() => props.items.reduce((a, b) => a + b.value, 0))
const segs = computed(() => {
  let acc = 0
  return props.items.map((it) => {
    const len = (it.value / total.value) * C
    const s = { ...it, len, off: -acc }
    acc += len
    return s
  })
})
const hov = ref<number | null>(null)
</script>

<template>
  <div class="donut">
    <svg viewBox="0 0 140 140" :width="size ?? 170" role="img" :aria-label="'Distribución: ' + items.map((i) => `${i.label} ${i.value}`).join(', ')">
      <circle cx="70" cy="70" :r="R" class="track" />
      <circle
        v-for="(s, i) in segs"
        :key="s.label"
        cx="70"
        cy="70"
        :r="R"
        class="seg"
        :class="{ dim: hov !== null && hov !== i }"
        :stroke="s.color"
        :stroke-dasharray="`${Math.max(s.len - 5, 0)} ${C}`"
        :stroke-dashoffset="s.off"
        :style="{ animationDelay: i * 120 + 'ms' }"
        @pointerenter="hov = i"
        @pointerleave="hov = null"
      />
      <text x="70" y="68" text-anchor="middle" class="big">{{ hov !== null ? items[hov].value : center }}</text>
      <text x="70" y="86" text-anchor="middle" class="sub">{{ hov !== null ? items[hov].label : sub }}</text>
    </svg>
    <ul class="leg">
      <li v-for="(s, i) in items" :key="s.label" @pointerenter="hov = i" @pointerleave="hov = null"
        ><i :style="{ background: s.color }" /><span>{{ s.label }}</span
        ><b>{{ s.value }}</b></li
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
.track {
  fill: none;
  stroke: var(--card-sunken);
  stroke-width: 15;
}
.seg {
  fill: none;
  stroke-width: 15;
  stroke-linecap: round;
  transform: rotate(-90deg);
  transform-origin: 70px 70px;
  transition:
    opacity var(--dur),
    stroke-width 300ms var(--ease-spring);
  animation: seg-in 1s var(--ease-out) both;
  cursor: pointer;
}
.seg:hover {
  stroke-width: 18;
}
.dim {
  opacity: 0.35;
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
  font-size: 24px;
  fill: var(--text);
}
.sub {
  font-size: 9px;
  fill: var(--text-3);
}
.leg {
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: var(--fs-sm);
  min-width: 140px;
}
.leg li {
  display: flex;
  align-items: center;
  gap: 8px;
}
.leg span {
  flex: 1;
  color: var(--text-2);
}
i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
</style>
