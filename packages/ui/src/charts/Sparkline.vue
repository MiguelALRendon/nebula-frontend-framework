<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{ data: number[]; tone?: 'up' | 'down' }>()
const pts = computed(() => {
  const mx = Math.max(...props.data),
    mn = Math.min(...props.data)
  return props.data.map((v, i) => `${(i / (props.data.length - 1)) * 100},${28 - ((v - mn) / (mx - mn || 1)) * 24}`).join(' ')
})
</script>
<template>
  <svg class="sp" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><polyline :points="pts" pathLength="1" /></svg>
</template>
<style scoped>
.sp {
  width: 88px;
  height: 32px;
  overflow: visible;
}
polyline {
  fill: none;
  stroke: var(--p-500);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw 1.2s var(--ease-out) forwards;
}
</style>
