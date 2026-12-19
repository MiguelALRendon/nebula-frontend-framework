<script setup lang="ts">
import { computed } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import { useStatusLook } from '../utils/statusLook'
import { toneClass, type NebulaTone } from '../utils/tones'

const props = defineProps<{ tone?: NebulaTone; substate?: string; label?: string }>()
const look = useStatusLook(() => props)
const text = computed(() => props.label || look.value.text)
</script>

<template>
  <span class="status" :class="toneClass(look.tone)">
    <span class="dot" aria-hidden="true" />
    <NebulaIcon :name="look.icon" class="ic" />
    <span class="text">{{ text }}</span>
  </span>
</template>

<style scoped src="../styles/tones.css"></style>

<style scoped>
.status {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  min-width: 0;
  max-width: 100%;
  color: var(--text);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
}
.dot {
  flex: none;
  width: var(--sp-2);
  height: var(--sp-2);
  border-radius: var(--r-pill);
  background: var(--tone-ic);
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
