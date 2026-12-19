<script setup lang="ts">
import NebulaIcon from '../NebulaIcon.vue'
import type { IconName } from '../../icons'

withDefaults(defineProps<{ icon?: IconName; dragging?: boolean }>(), { icon: 'grip' })
</script>

<template>
  <span class="grip" :class="{ dragging }" aria-hidden="true">
    <NebulaIcon :name="icon" :size="16" />
  </span>
</template>

<style scoped>
.grip {
  display: inline-grid;
  flex: none;
  place-items: center;
  min-width: var(--tap);
  min-height: var(--tap);
  color: var(--text-2);
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.grip.dragging {
  cursor: grabbing;
}
</style>
