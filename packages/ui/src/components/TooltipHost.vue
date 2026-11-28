<script setup lang="ts">
import { tip } from '../utils/tooltip'
</script>
<template>
  <Teleport to="body">
    <Transition name="pop">
      <div v-if="tip.show" class="glass tip" role="tooltip" :class="{ below: tip.below }" :style="{ left: tip.x + 'px', top: tip.y + 'px' }">{{ tip.text }}</div>
    </Transition>
  </Teleport>
</template>
<style scoped>
.tip { position: fixed; z-index: 1200; transform: translate(-50%, -100%); padding: 7px 14px; border-radius: var(--r-pill); font-size: var(--fs-sm); font-weight: 560; pointer-events: none; white-space: nowrap; transform-origin: 50% 100%; }
.tip.below { transform: translate(-50%, 0); transform-origin: 50% 0; }
</style>
