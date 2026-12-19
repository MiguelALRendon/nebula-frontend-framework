<script setup lang="ts">
import { computed } from 'vue'
import { initials } from '../utils/initials'

const props = withDefaults(defineProps<{ name: string; hue?: number; size?: number }>(), { hue: 158 })
const shown = computed(() => initials(props.name))
</script>

<template>
  <span class="avatar" :style="{ '--s': size === undefined ? 'var(--avatar-size)' : `${size}px`, '--h': hue }" :title="name" role="img" :aria-label="name">{{
    shown
  }}</span>
</template>

<style scoped>
.avatar {
  display: inline-grid;
  place-items: center;
  width: var(--s);
  height: var(--s);
  border-radius: 50%;
  flex: none;
  font-size: calc(var(--s) * 0.36);
  font-weight: var(--fw-bold);
  letter-spacing: 0.01em;
  background: linear-gradient(145deg, hsl(var(--h) var(--avatar-from)), hsl(var(--h) var(--avatar-to)));
  color: hsl(var(--h) var(--avatar-ink));
  box-shadow: var(--elev-1);
  user-select: none;
}
</style>
