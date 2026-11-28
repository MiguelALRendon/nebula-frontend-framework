<script setup lang="ts">
import { computed } from 'vue'
import { icons, type IconName } from '../icons/index'

const props = withDefaults(defineProps<{ name: IconName | (string & {}); size?: number; stroke?: number; filled?: boolean }>(), {
  size: 20,
  stroke: 2.5, // DESIGN.md §7.2
  filled: false,
})
const comp = computed(() => icons[props.name])
</script>

<template>
  <component
    :is="comp"
    :size="size"
    :stroke-width="stroke"
    class="n-icon"
    :class="{ 'is-filled': filled }"
    aria-hidden="true"
  />
</template>

<style>
.n-icon { flex: none; transition: fill var(--dur) var(--ease-soft), transform 360ms var(--ease-spring); fill: transparent; }
.n-icon.is-filled { fill: color-mix(in srgb, currentColor 24%, transparent); }
</style>
