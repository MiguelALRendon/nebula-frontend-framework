<script setup lang="ts">
import { inject } from 'vue'
import { NEBULA_TOASTS, toastsStore, type Toast } from '../stores/toasts'
import NebulaIcon from './NebulaIcon.vue'
import NebulaButton from './NebulaButton.vue'
import { statusLook } from '../utils/statusLook'
import { useI18n } from '../utils/i18n'

const { toasts, dismiss } = inject(NEBULA_TOASTS, toastsStore)
const i18n = useI18n()
const timing = (ttl: number) => ({ animationDuration: `${ttl}ms` })
const look = (toast: Toast) => {
  const found = statusLook(toast.substate, toast.tone)
  return { ...found, icon: found.labelKey ? found.icon : (toast.icon ?? found.icon), text: found.labelKey ? i18n.t(found.labelKey) : found.raw }
}
</script>

<template>
  <Teleport to="body">
    <div class="host" data-toast-host role="region" aria-live="polite" :aria-label="i18n.t('nebula.toast.region')">
      <TransitionGroup name="slide">
        <article v-for="t in toasts" :key="t.id" class="glass toast" :class="`t-${look(t).tone}`" role="status">
          <span class="ic"><NebulaIcon :name="look(t).icon" :size="22" filled /></span>
          <div class="tx"
            ><small v-if="look(t).text" class="sub">{{ look(t).text }}</small
            ><strong>{{ t.title }}</strong
            ><p v-if="t.text">{{ t.text }}</p></div
          >
          <NebulaButton icon="close" size="sm" variant="bordered" :label="i18n.t('nebula.toast.close')" @click="dismiss(t.id)" />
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
  width: min(var(--toast-w), calc(100vw - var(--sp-7)));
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
  width: var(--h-option);
  height: var(--h-option);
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
.sub {
  display: block;
  font-size: var(--fs-xs);
  font-weight: var(--fw-bold);
  color: var(--tone-fg);
}
p {
  font-size: var(--fs-sm);
  color: var(--text-2);
  margin-top: var(--sp-1);
}
.timer {
  position: absolute;
  left: 0;
  bottom: 0;
  height: var(--stroke-thick);
  width: 100%;
  background: var(--tone-em);
  transform-origin: left;
  opacity: var(--op-soft);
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
@media (max-width: 720px) {
  .host {
    right: var(--sp-4);
    top: var(--sp-3);
  }
}
</style>
