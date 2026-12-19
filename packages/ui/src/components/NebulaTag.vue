<script setup lang="ts">
import { computed } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import type { IconName } from '../icons'
import { useStatusLook } from '../utils/statusLook'
import { toneClass, type NebulaTone } from '../utils/tones'

const props = defineProps<{ tone?: NebulaTone; substate?: string; icon?: IconName }>()
const look = useStatusLook(() => props)
const icon = computed(() => (props.substate === undefined ? (props.icon ?? look.value.icon) : look.value.icon))
</script>

<template>
  <span class="tag" :class="toneClass(look.tone)">
    <NebulaIcon :name="icon" class="ic" />
    <span class="text"
      ><slot>{{ look.text }}</slot></span
    >
  </span>
</template>

<style scoped src="../styles/tones.css"></style>

<style scoped>
.tag {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  min-width: 0;
  max-width: 100%;
  min-height: var(--h-control-sm);
  padding: var(--sp-1) var(--sp-3);
  border-radius: var(--r-pill);
  background: var(--tone-bg);
  color: var(--tone-fg);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
}
.ic {
  flex: none;
  width: calc(var(--h-control-sm) * 0.45);
  height: calc(var(--h-control-sm) * 0.45);
  color: var(--tone-ic);
}
.text {
  min-width: 0;
  overflow-wrap: anywhere;
}
</style>
