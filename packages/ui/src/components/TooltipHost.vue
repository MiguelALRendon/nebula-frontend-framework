<script setup lang="ts">
import { computed, inject } from 'vue'
import { NEBULA_TOOLTIP, tooltipStore } from '../utils/tooltip'

const { tip } = inject(NEBULA_TOOLTIP, tooltipStore)
const style = computed(() => ({ left: `${tip.x}px`, top: `${tip.y}px` }))
const placement = computed(() => ({ below: tip.below }))
</script>
<template>
  <Teleport to="body">
    <Transition name="pop">
      <div v-if="tip.show" class="glass tip" role="tooltip" :class="placement" :style="style">{{ tip.text }}</div>
    </Transition>
  </Teleport>
</template>
<style scoped>
.tip {
  position: fixed;
  z-index: var(--z-tooltip);
  transform: translate(-50%, -100%);
  padding: 7px 14px;
  border-radius: var(--r-pill);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  pointer-events: none;
  white-space: nowrap;
  transform-origin: 50% 100%;
}
.tip.below {
  transform: translate(-50%, 0);
  transform-origin: 50% 0;
}
</style>
