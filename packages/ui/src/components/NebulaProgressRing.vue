<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../utils/i18n'
import { clamp } from '../utils/number'
import { formatNumber } from '../utils/region'
import { toneClass, type NebulaTone } from '../utils/tones'

const props = withDefaults(defineProps<{ value: number; tone?: NebulaTone; size?: 'sm' | 'md' | 'lg'; label?: string }>(), {
  tone: 'info',
  size: 'md',
})
const i18n = useI18n()
const percent = computed(() => (Number.isFinite(props.value) ? clamp(props.value, 0, 100) : 0))
const text = computed(() => formatNumber(percent.value / 100, { style: 'percent', maximumFractionDigits: 0 }))
</script>

<template>
  <div
    class="ring"
    :class="[toneClass(tone), `s-${size}`]"
    role="progressbar"
    :aria-valuenow="Math.round(percent)"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-label="label ?? i18n.t('nebula.progress.label')"
  >
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <circle class="track" cx="18" cy="18" r="16" />
      <circle v-if="percent > 0" class="arc" cx="18" cy="18" r="16" pathLength="100" :stroke-dasharray="`${percent} 100`" />
    </svg>
    <span class="value n-num">{{ text }}</span>
  </div>
</template>

<style scoped src="../styles/tones.css"></style>

<style scoped>
.ring {
  --d: calc(var(--h-control) * 2);
  position: relative;
  display: inline-grid;
  flex: none;
  place-items: center;
  width: var(--d);
  height: var(--d);
  color: var(--text);
  font-size: var(--fs-md);
}
.s-sm {
  --d: calc(var(--h-control) * 1.25);
  font-size: var(--fs-2xs);
}
.s-lg {
  --d: calc(var(--h-control-lg) * 2.5);
  font-size: var(--fs-xl);
}
svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}
circle {
  fill: none;
  stroke-width: 3;
}
.track {
  stroke: var(--card-sunken);
}
.arc {
  stroke: var(--tone-ic);
  transition: stroke-dasharray var(--dur-organic) var(--ease-out);
}
.value {
  position: relative;
  text-align: center;
  font-weight: var(--fw-strong);
}
</style>
