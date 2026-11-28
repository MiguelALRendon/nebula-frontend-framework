<script setup lang="ts">
withDefaults(defineProps<{ value: number; tone?: 'primary' | 'warning' | 'error' | 'success'; thick?: boolean; label?: string }>(), { tone: 'primary' })
</script>

<template>
  <div class="prog" :class="[`t-${tone}`, { thick }]" role="progressbar" :aria-valuenow="value" aria-valuemin="0" aria-valuemax="100" :aria-label="label ?? 'Progreso'">
    <span class="fill" :style="{ width: value + '%' }" />
  </div>
</template>

<style scoped>
.prog { --c1: var(--p-300); --c2: var(--p-500); height: 8px; border-radius: var(--r-pill); background: var(--card-sunken); box-shadow: inset 1px 1px 3px var(--sh), inset -1px -1px 2px var(--hl); overflow: hidden; }
.thick { height: 12px; }
.fill { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--c1), var(--c2)); box-shadow: 0 0 10px color-mix(in srgb, var(--c2) 40%, transparent); transform-origin: left; animation: fill-in 900ms var(--ease-out) both; }
.t-warning { --c1: var(--warning-em); --c2: var(--warning-ic); }
.t-error { --c1: var(--error-em); --c2: var(--error-ic); }
.t-success { --c1: var(--success-em); --c2: var(--success-ic); }
@keyframes fill-in { from { transform: scaleX(0); } }
</style>
