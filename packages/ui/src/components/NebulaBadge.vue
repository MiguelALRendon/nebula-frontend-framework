<script setup lang="ts">
import { computed } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import type { IconName } from '../icons/index'
import { ICON_SIZE } from '../utils/iconSizes'
import { useStatusLook } from '../utils/statusLook'
import type { NebulaTone } from '../utils/tones'

const props = withDefaults(defineProps<{ tone?: NebulaTone; status?: string; icon?: IconName; size?: 'sm' | 'md' }>(), {
  tone: 'info',
  size: 'md',
})
const look = useStatusLook(() => ({ substate: props.status, tone: props.tone }))
const icon = computed(() => (props.status === undefined ? (props.icon ?? look.value.icon) : look.value.icon))
</script>

<template>
  <span class="badge n-num" :class="[`t-${look.tone}`, `s-${size}`]">
    <NebulaIcon :name="icon" :size="size === 'sm' ? ICON_SIZE.tiny : ICON_SIZE.base" :stroke="2.5" filled />
    <span class="text"
      ><slot>{{ look.text }}</slot></span
    >
  </span>
</template>

<style scoped src="../styles/tones.css"></style>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  height: var(--h-badge);
  padding: 0 var(--sp-3) 0 var(--sp-2);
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
  height: var(--h-badge-sm);
  font-size: var(--fs-xs);
}
</style>
