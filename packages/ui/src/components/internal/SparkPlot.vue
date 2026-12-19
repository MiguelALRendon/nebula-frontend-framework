<script setup lang="ts">
defineProps<{ points: string }>()
</script>

<template>
  <svg class="sp" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><polyline :points="points" pathLength="1" /></svg>
</template>

<style scoped>
.sp {
  width: var(--spark-w);
  height: var(--spark-h);
  overflow: visible;
}
polyline {
  fill: none;
  stroke: var(--spark-ink, var(--link));
  stroke-width: var(--stroke-thick);
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw var(--dur-draw) var(--ease-out) forwards;
}
</style>
