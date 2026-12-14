<script setup lang="ts">
import NIcon from './NIcon.vue'
import type { IconName } from '../icons/index'
import { toneIcon, type NebulaTone } from '../utils/tones'
withDefaults(defineProps<{ tone?: NebulaTone | 'neutral'; icon?: IconName; size?: 'sm' | 'md' }>(), {
  tone: 'neutral',
  size: 'md',
})
const defaults: Record<string, IconName> = { ...toneIcon, neutral: 'clock' }
</script>

<template>
  <span class="badge" :class="[`t-${tone}`, `s-${size}`]">
    <NIcon :name="icon ?? defaults[tone]" :size="size === 'sm' ? 13 : 15" :stroke="2.5" filled />
    <span><slot /></span>
  </span>
</template>

<style scoped src="../styles/tones.css"></style>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 12px 0 9px;
  border-radius: var(--r-pill);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  white-space: nowrap;
  background: var(--tone-bg);
  color: var(--tone-fg);
}
.badge .n-icon {
  color: var(--tone-ic);
}
.s-sm {
  height: 24px;
  font-size: var(--fs-xs);
  padding: 0 10px 0 7px;
}
.t-neutral {
  --tone-bg: var(--card-sunken);
  --tone-fg: var(--text-2);
  --tone-ic: var(--text-2);
}
</style>
