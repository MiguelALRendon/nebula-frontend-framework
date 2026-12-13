<script setup lang="ts">
import NIcon from './NIcon.vue'
import type { IconName } from '../icons/index'
withDefaults(defineProps<{ tone?: 'success' | 'info' | 'warning' | 'error' | 'neutral'; icon?: IconName; size?: 'sm' | 'md' }>(), {
  tone: 'neutral',
  size: 'md',
})
const defaults: Record<string, IconName> = { success: 'success', info: 'info', warning: 'warning', error: 'error', neutral: 'clock' }
</script>

<template>
  <span class="badge" :class="[`t-${tone}`, `s-${size}`]">
    <NIcon :name="icon ?? defaults[tone]" :size="size === 'sm' ? 13 : 15" :stroke="2.5" filled />
    <span><slot /></span>
  </span>
</template>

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
  background: var(--b);
  color: var(--f);
}
.badge .n-icon {
  color: var(--i);
}
.s-sm {
  height: 24px;
  font-size: var(--fs-xs);
  padding: 0 10px 0 7px;
}
.t-success {
  --b: var(--success-bg);
  --f: var(--success-fg);
  --i: var(--success-ic);
}
.t-info {
  --b: var(--info-bg);
  --f: var(--info-fg);
  --i: var(--info-ic);
}
.t-warning {
  --b: var(--warning-bg);
  --f: var(--warning-fg);
  --i: var(--warning-ic);
}
.t-error {
  --b: var(--error-bg);
  --f: var(--error-fg);
  --i: var(--error-ic);
}
.t-neutral {
  --b: var(--card-sunken);
  --f: var(--text-2);
  --i: var(--text-2);
}
</style>
