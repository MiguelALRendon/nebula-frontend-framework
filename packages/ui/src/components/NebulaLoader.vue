<script setup lang="ts">
import { useI18n } from '../utils/i18n'

withDefaults(defineProps<{ size?: number; mode?: 'loading' | 'static' | 'hover'; label?: string }>(), { mode: 'loading' })
const i18n = useI18n()
</script>

<template>
  <svg
    class="loader"
    :class="`m-${mode}`"
    :style="size === undefined ? undefined : { width: `${size}px`, height: `${size}px` }"
    viewBox="0 0 48 48"
    role="img"
    :aria-label="mode === 'loading' ? (label ?? i18n.t('nebula.loader.label')) : i18n.t('nebula.loader.brand')"
  >
    <g filter="url(#nebula-goo)">
      <circle class="d main" cx="24" cy="26" r="10" />
      <circle class="d a" cx="14" cy="16" r="6" />
      <circle class="d b" cx="35" cy="17" r="5" />
      <circle class="d c" cx="26" cy="38" r="4" />
    </g>
  </svg>
</template>

<style scoped>
.loader {
  display: block;
  width: var(--loader-size);
  height: var(--loader-size);
  overflow: visible;
}
.d {
  fill: var(--primary);
  transition: transform var(--dur-slow) var(--ease-spring);
}
.d.b,
.d.c {
  fill: var(--s-600);
}
[data-theme='dark'] .d.b,
[data-theme='dark'] .d.c {
  fill: var(--p-300);
}
.d.main {
  transform-box: fill-box;
  transform-origin: center;
}
.a {
  --rest: translate(5px, 6px);
  --away: translate(-3px, -4px);
  --near: translate(-2px, -2px);
}
.b {
  --rest: translate(-6px, 5px);
  --away: translate(5px, -5px);
  --near: translate(3px, -3px);
}
.c {
  --rest: translate(0, -6px);
  --away: translate(3px, 8px);
  --near: translate(2px, 5px);
}
.m-static .d:not(.main),
.m-hover .d:not(.main) {
  transform: var(--rest);
}
:global(.brand:hover) .m-hover .d:not(.main),
:global(.brand:focus-visible) .m-hover .d:not(.main) {
  transform: var(--near);
}
.m-loading .main {
  animation: breathe var(--dur-loop) ease-in-out infinite;
}
.m-loading .d:not(.main) {
  animation: sep var(--dur-loop) ease-in-out infinite;
}
.m-loading .b {
  animation-delay: calc(var(--dur-loop) / 9);
}
.m-loading .c {
  animation-delay: calc(var(--dur-loop) * 2 / 9);
}
@keyframes breathe {
  50% {
    transform: scale(0.88);
  }
}
@keyframes sep {
  0%,
  100% {
    transform: var(--rest);
  }
  50% {
    transform: var(--away);
  }
}
@media (prefers-reduced-motion: reduce) {
  .m-loading .d {
    animation: pulse-rm var(--dur-pulse) ease-in-out infinite !important;
    transform: none;
  }
  .m-loading .d:not(.main) {
    transform: var(--rest) !important;
  }
}
</style>
