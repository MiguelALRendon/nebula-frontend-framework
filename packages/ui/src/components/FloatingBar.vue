<script setup lang="ts">
defineProps<{ show: boolean }>()
</script>
<template>
  <Teleport to="body">
    <Transition name="bar">
      <div v-if="show" class="glass bar" role="toolbar" aria-label="Acciones sobre la selección"><slot /></div>
    </Transition>
  </Teleport>
</template>
<style scoped>
.bar {
  position: fixed;
  z-index: var(--z-bar);
  left: 50%;
  bottom: var(--sp-6);
  translate: -50% 0;
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-3) var(--sp-4) var(--sp-3) var(--sp-6);
  border-radius: var(--r-pill);
  max-width: calc(100vw - 24px);
  flex-wrap: wrap;
  justify-content: center;
}
.bar-enter-active {
  transition:
    transform 520ms var(--ease-spring),
    opacity 200ms;
}
.bar-leave-active {
  transition:
    transform 200ms var(--ease-soft),
    opacity 150ms;
}
.bar-enter-from,
.bar-leave-to {
  opacity: 0;
  transform: translateY(40px) scale(0.9);
}
@media (max-width: 640px) {
  .bar {
    bottom: 88px;
    padding-left: var(--sp-4);
    border-radius: var(--r-md);
  }
}
</style>
