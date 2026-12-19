<script setup lang="ts">
import { useI18n } from '../utils/i18n'

defineProps<{ show: boolean }>()
const i18n = useI18n()
</script>
<template>
  <Teleport to="body">
    <Transition name="bar">
      <div v-if="show" class="glass bar" role="toolbar" :aria-label="i18n.t('nebula.floatingbar.label')"><slot /></div>
    </Transition>
  </Teleport>
</template>
<style scoped>
.bar {
  position: fixed;
  z-index: var(--z-bar);
  inset-inline: 0;
  bottom: var(--sp-6);
  margin-inline: auto;
  width: max-content;
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  min-height: var(--h-control);
  padding: var(--sp-3) var(--sp-4) var(--sp-3) var(--sp-6);
  border-radius: var(--r-pill);
  max-width: calc(100% - var(--sp-6));
  flex-wrap: wrap;
  justify-content: center;
}
.bar-enter-active {
  transition:
    transform var(--dur-organic) var(--ease-spring),
    opacity var(--dur-quick);
}
.bar-leave-active {
  transition:
    transform var(--dur-quick) var(--ease-soft),
    opacity var(--dur);
}
.bar-enter-from,
.bar-leave-to {
  opacity: 0;
  transform: translateY(var(--float-offset)) scale(var(--float-scale));
}
@media (max-width: 720px) {
  .bar {
    bottom: var(--sp-3);
    padding-left: var(--sp-4);
    border-radius: var(--r-md);
  }
}
</style>
