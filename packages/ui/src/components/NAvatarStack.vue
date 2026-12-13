<script setup lang="ts">
import NAvatar from './NAvatar.vue'
withDefaults(defineProps<{ people: { name: string; hue?: number }[]; max?: number; size?: number }>(), { max: 3, size: 30 })
</script>

<template>
  <span class="avs">
    <NAvatar v-for="(p, i) in people.slice(0, max)" :key="p.name + i" :name="p.name" :hue="p.hue" :size="size" />
    <span v-if="people.length > max" class="more" :style="{ '--s': size + 'px' }">+{{ people.length - max }}</span>
  </span>
</template>

<style scoped>
.avs {
  display: inline-flex;
  align-items: center;
  padding-left: 8px;
}
.avs > * {
  margin-left: -9px;
}
.avs :deep(.avatar) {
  outline: 2.5px solid var(--card);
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
  color: var(--text-2);
  outline: 2.5px solid var(--card);
  padding: 0 6px;
}
</style>
