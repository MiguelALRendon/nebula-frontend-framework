<script setup lang="ts">
import { useI18n } from '../utils/i18n'

withDefaults(
  defineProps<{
    title?: string
    description?: string
    variant?: 'empty' | 'no-results' | 'error'
    announce?: boolean
  }>(),
  { title: undefined, description: undefined, variant: 'empty' },
)

const i18n = useI18n()
</script>

<template>
  <div class="n-empty" :class="variant" :role="announce ? 'status' : undefined">
    <svg class="art" viewBox="0 0 120 96" aria-hidden="true" focusable="false">
      <ellipse class="halo" cx="60" cy="50" rx="52" ry="40" />
      <template v-if="variant === 'empty'">
        <path class="line" pathLength="1" d="M26 48 36 26h48l10 22v24a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6Z" />
        <path class="line accent" pathLength="1" d="M26 48h20a14 10 0 0 0 28 0h20" />
        <path class="line accent" pathLength="1" d="M60 8v8M40 12l4 6M80 12l-4 6" />
      </template>
      <template v-else-if="variant === 'no-results'">
        <path class="line" pathLength="1" d="M24 30h34M24 46h22M24 62h28" />
        <path class="line accent" pathLength="1" d="M74 24a20 20 0 1 1 0 40 20 20 0 0 1 0-40Z" />
        <path class="line accent" pathLength="1" d="m88 59 14 17" />
      </template>
      <template v-else>
        <path class="line" pathLength="1" d="M54 20a7 7 0 0 1 12 0l30 52a7 7 0 0 1-6 11H30a7 7 0 0 1-6-11Z" />
        <path class="line accent" pathLength="1" d="M60 38v20M60 70v1" />
      </template>
    </svg>
    <p class="title">{{ title ?? i18n.t(`nebula.emptystate.${variant}`) }}</p>
    <p v-if="description" class="description">{{ description }}</p>
    <div v-if="$slots.action" class="action slot-buttons">
      <slot name="action" />
    </div>
  </div>
</template>

<style scoped src="../styles/slot-buttons.css"></style>

<style scoped>
.n-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-3);
  min-width: 0;
  padding: var(--sp-6) var(--sp-4);
  color: var(--text);
  text-align: center;
  overflow-wrap: anywhere;
}
.art {
  width: 10rem;
  max-width: 100%;
  height: auto;
}
.halo {
  fill: var(--primary-tint);
  transform-box: fill-box;
  transform-origin: center;
  animation: pop var(--dur-organic) var(--ease-spring) both;
}
.line {
  fill: none;
  stroke: var(--text-2);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw var(--dur-organic) var(--ease-out) both;
}
.line.accent {
  stroke: var(--link);
}
.error .halo {
  fill: var(--error-bg);
}
.error .line.accent {
  stroke: var(--error-ic);
}
.title {
  font-weight: var(--fw-bold);
  font-size: var(--fs-lg);
}
.description {
  max-width: 28rem;
  color: var(--text-2);
}
.action {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--sp-3);
}
</style>
