<script lang="ts">
const DEFAULT_SIZE = 20
const DEFAULT_STROKE = 2.5
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { resolveIcon, type IconName } from '../icons/index'

const props = withDefaults(defineProps<{ name: IconName | (string & {}); size?: number; stroke?: number; filled?: boolean }>(), {
  size: DEFAULT_SIZE,
  stroke: DEFAULT_STROKE,
  filled: false,
})
const positive = (value: number, fallback: number): number => (Number.isFinite(value) && value > 0 ? value : fallback)
const comp = computed(() => resolveIcon(props.name))
</script>

<template>
  <component
    :is="comp"
    :size="positive(size, DEFAULT_SIZE)"
    :stroke-width="positive(stroke, DEFAULT_STROKE)"
    class="n-icon"
    :class="{ 'is-filled': filled }"
    aria-hidden="true"
  />
</template>

<style>
.n-icon {
  flex: none;
  transition:
    fill var(--dur) var(--ease-soft),
    transform var(--dur-spring) var(--ease-spring);
  fill: transparent;
}
.n-icon.is-filled {
  fill: color-mix(in srgb, currentColor 24%, transparent);
}
</style>
