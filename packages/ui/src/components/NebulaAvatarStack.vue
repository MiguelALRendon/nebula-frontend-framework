<script setup lang="ts">
import NebulaAvatar from './NebulaAvatar.vue'
withDefaults(defineProps<{ people: { name: string; hue?: number }[]; max?: number; size?: number }>(), { max: 3 })
</script>

<template>
  <span class="avs">
    <NebulaAvatar v-for="(p, i) in people.slice(0, max)" :key="p.name + i" :name="p.name" :hue="p.hue" :size="size" />
    <span v-if="people.length > max" class="more n-num" :style="{ '--s': size === undefined ? 'var(--avatar-size)' : `${size}px` }"
      >+{{ people.length - max }}</span
    >
  </span>
</template>

<style scoped>
.avs {
  display: inline-flex;
  align-items: center;
  padding-left: var(--sp-2);
}
.avs > * {
  margin-left: calc(var(--sp-2) * -1);
}
.avs :deep(.avatar) {
  outline: var(--focus-w) solid var(--card);
}
.more {
  display: inline-grid;
  place-items: center;
  min-width: var(--s);
  height: var(--s);
  border-radius: var(--r-pill);
  font-size: var(--fs-xs);
  font-weight: var(--fw-bold);
  background: var(--card-sunken);
  color: var(--text);
  outline: var(--focus-w) solid var(--card);
  padding: 0 var(--sp-2);
}
</style>
