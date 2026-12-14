<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../utils/i18n'
import { formatNumber } from '../utils/region'
import { toneClass, type NebulaTone } from '../utils/tones'

const props = withDefaults(defineProps<{ value: number; max?: number; tone?: NebulaTone; showZero?: boolean; label?: string }>(), {
  max: 99,
  tone: 'error',
})
const i18n = useI18n()
const valid = computed(() => Number.isInteger(props.value) && props.value >= 0)
const visible = computed(() => valid.value && (props.value > 0 || props.showZero))
const shown = computed(() => (props.value > props.max ? `${formatNumber(props.max)}+` : formatNumber(props.value)))
const spoken = computed(() => {
  const n = formatNumber(props.value)
  if (props.label !== undefined) return props.label.replaceAll('{n}', n)
  return i18n.t(props.value === 1 ? 'nebula.counter.labelOne' : 'nebula.counter.labelMany', { n })
})
</script>

<template>
  <span class="counter" :class="toneClass(tone)">
    <slot />
    <span v-if="visible" class="bubble n-num" aria-hidden="true">{{ shown }}</span>
    <span v-if="valid" class="sr-only">{{ spoken }}</span>
  </span>
</template>

<style scoped src="../styles/tones.css"></style>

<style scoped>
.counter {
  position: relative;
  display: inline-flex;
}
.bubble {
  position: absolute;
  top: calc(var(--sp-2) * -1);
  right: calc(var(--sp-2) * -1);
  display: grid;
  place-items: center;
  min-width: calc(var(--h-control-sm) * 0.6);
  height: calc(var(--h-control-sm) * 0.6);
  padding: 0 var(--sp-1);
  border-radius: var(--r-pill);
  background: var(--tone-bg);
  color: var(--tone-fg);
  box-shadow: var(--ring-control);
  font-size: var(--fs-2xs);
  font-weight: var(--fw-heavy);
  text-align: center;
  white-space: nowrap;
  pointer-events: none;
}
</style>
