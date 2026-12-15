<script setup lang="ts">
import { inject } from 'vue'
import { NEBULA_TOASTS, toastsStore } from '../stores/toasts'
import NIcon from './NIcon.vue'
import NButton from './NButton.vue'

const { toasts, dismiss } = inject(NEBULA_TOASTS, toastsStore)
const timing = (ttl: number) => ({ animationDuration: `${ttl}ms` })
</script>

<template>
  <Teleport to="body">
    <div class="host" data-toast-host role="region" aria-live="polite" aria-label="Notificaciones">
      <TransitionGroup name="slide">
        <article v-for="t in toasts" :key="t.id" class="glass toast" :class="`t-${t.tone}`" role="status">
          <span class="ic"><NIcon :name="t.icon" :size="22" filled /></span>
          <div class="tx"
            ><strong>{{ t.title }}</strong
            ><p v-if="t.text">{{ t.text }}</p></div
          >
          <NButton icon="close" size="sm" variant="bordered" label="Cerrar notificación" @click="dismiss(t.id)" />
          <span class="timer" :style="timing(t.ttl)" />
        </article>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped src="../styles/tones.css"></style>

<style scoped>
.host {
  position: fixed;
  top: var(--sp-5);
  right: var(--sp-5);
  z-index: var(--z-toast);
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  width: min(400px, calc(100vw - 32px));
  pointer-events: none;
}
.toast {
  pointer-events: auto;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-4) var(--sp-4) var(--sp-4) var(--sp-4);
  border-radius: var(--r-md);
  background: linear-gradient(135deg, color-mix(in srgb, var(--tone-bg) 85%, transparent), var(--glass-bg) 70%);
}
.ic {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  flex: none;
  background: color-mix(in srgb, var(--tone-em) 22%, transparent);
  color: var(--tone-ic);
}
.tx {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
strong {
  font-size: var(--fs-md);
}
p {
  font-size: var(--fs-sm);
  color: var(--text-2);
  margin-top: 2px;
}
.timer {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 3px;
  width: 100%;
  background: var(--tone-em);
  transform-origin: left;
  opacity: 0.7;
  animation: timer linear forwards;
}
@keyframes timer {
  to {
    transform: scaleX(0);
  }
}
.slide-move {
  transition: transform var(--dur-swing) var(--ease-spring);
}
@media (max-width: 640px) {
  .host {
    right: 16px;
    top: 12px;
  }
}
</style>
