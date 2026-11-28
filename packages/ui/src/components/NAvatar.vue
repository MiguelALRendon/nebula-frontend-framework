<script setup lang="ts">
import { computed } from 'vue'

/* Avatar con iniciales y color derivado de un matiz. No depende de ningún modelo de datos. */
const props = withDefaults(defineProps<{ name: string; hue?: number; size?: number }>(), { hue: 158, size: 34 })
const initials = computed(() => props.name.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0]).join('').toUpperCase())
</script>

<template>
  <span class="avatar" :style="{ '--s': size + 'px', '--h': hue }" :title="name" role="img" :aria-label="name">{{ initials }}</span>
</template>

<style scoped>
.avatar { display: inline-grid; place-items: center; width: var(--s); height: var(--s); border-radius: 50%; flex: none; font-size: calc(var(--s) * 0.36); font-weight: 650; letter-spacing: 0.01em;
  background: linear-gradient(145deg, hsl(var(--h) 55% 84%), hsl(var(--h) 45% 72%)); color: hsl(var(--h) 55% 17%); box-shadow: var(--elev-1); user-select: none; }
[data-theme='dark'] .avatar { background: linear-gradient(145deg, hsl(var(--h) 45% 42%), hsl(var(--h) 45% 30%)); color: hsl(var(--h) 60% 94%); }
</style>
