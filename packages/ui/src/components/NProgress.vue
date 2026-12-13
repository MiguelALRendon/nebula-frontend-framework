<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ value: number; tone?: 'primary' | 'warning' | 'error' | 'success'; thick?: boolean; label?: string }>(), {
  tone: 'primary',
})
const percent = computed(() => (Number.isFinite(props.value) ? Math.min(100, Math.max(0, props.value)) : 0))
</script>

<template>
  <div
    class="prog"
    :class="[`t-${tone}`, { thick }]"
    role="progressbar"
    :aria-valuenow="Math.round(percent)"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-label="label ?? 'Progreso'"
  >
    <span class="fill" :style="{ width: `${percent}%` }" />
  </div>
</template>

<style scoped>
.prog {
  --c: var(--link);
  height: 8px;
  border-radius: var(--r-pill);
  background: var(--card-sunken);
  box-shadow: var(--ring-primary);
  overflow: hidden;
}
.thick {
  height: 12px;
}
.fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--c);
  transform-origin: left;
  transition: width var(--dur-organic) var(--ease-out);
  animation: fill-in 900ms var(--ease-out) both;
}
.t-warning {
  --c: var(--warning-ic);
}
.t-error {
  --c: var(--error-ic);
}
.t-success {
  --c: var(--success-ic);
}
@keyframes fill-in {
  from {
    transform: scaleX(0);
  }
}
</style>
