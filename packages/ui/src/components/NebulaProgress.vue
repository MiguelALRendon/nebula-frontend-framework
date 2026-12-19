<script setup lang="ts">
import { computed } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'
import { ICON_SIZE } from '../utils/iconSizes'
import { clamp } from '../utils/number'
import { NEBULA_TONES, toneIcon, type NebulaTone } from '../utils/tones'

type ProgressTone = 'primary' | 'warning' | 'error' | 'success'

const props = withDefaults(defineProps<{ value: number; tone?: ProgressTone; thick?: boolean; label?: string }>(), {
  tone: 'primary',
})
const i18n = useI18n()
const percent = computed(() => (typeof props.value === 'number' && !Number.isNaN(props.value) ? clamp(props.value, 0, 100) : 0))
const stated = computed(() => NEBULA_TONES.find((tone): tone is NebulaTone => tone === props.tone))
const stateText = computed(() => (stated.value ? i18n.t(`nebula.tone.${stated.value}`) : undefined))
</script>

<template>
  <div class="prog-wrap">
    <div
      class="prog"
      :class="[`t-${tone}`, { thick }]"
      role="progressbar"
      :aria-valuenow="Math.round(percent)"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuetext="stateText ? `${Math.round(percent)} % · ${stateText}` : undefined"
      :aria-label="label ?? i18n.t('nebula.progress.label')"
    >
      <span class="fill" :style="{ width: `${percent}%` }" />
    </div>
    <span v-if="stated" class="state" :class="`t-${stated}`" data-progress-state>
      <NebulaIcon :name="toneIcon[stated]" :size="ICON_SIZE.small" filled /><span class="sr-only">{{ stateText }}</span>
    </span>
  </div>
</template>

<style scoped src="../styles/tones.css"></style>

<style scoped>
.prog-wrap {
  display: flex;
  width: 100%;
  align-items: center;
  gap: var(--sp-2);
  min-width: 0;
}
.prog {
  --c: var(--link);
  flex: 1;
  min-width: 0;
  height: var(--h-bar);
  border-radius: var(--r-pill);
  background: var(--card-sunken);
  box-shadow: var(--ring-primary);
  overflow: hidden;
}
.thick {
  height: var(--h-bar-thick);
}
.state {
  display: inline-flex;
  flex: none;
  color: var(--tone-ic);
}
.fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--c);
  transform-origin: left;
  transition: width var(--dur-organic) var(--ease-out);
  animation: fill-in var(--dur-reveal) var(--ease-out) both;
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
