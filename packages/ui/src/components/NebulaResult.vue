<script lang="ts">
import type { IconName } from '../icons'
import type { NebulaTone } from '../utils/tones'

export type ResultVariant = 'success' | '403' | '404' | '500' | 'offline'

const VARIANTS: Record<ResultVariant, { tone: NebulaTone; icon: IconName; code?: string }> = {
  success: { tone: 'success', icon: 'success' },
  '403': { tone: 'warning', icon: 'lock', code: '403' },
  '404': { tone: 'info', icon: 'search', code: '404' },
  '500': { tone: 'error', icon: 'error', code: '500' },
  offline: { tone: 'error', icon: 'wifi-off' },
}
</script>

<script setup lang="ts">
import { computed } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'
import { toneClass } from '../utils/tones'

const props = defineProps<{ variant: ResultVariant; title?: string; description?: string }>()
const i18n = useI18n()
const key = computed<ResultVariant>(() => (Object.hasOwn(VARIANTS, props.variant) ? props.variant : '500'))
const look = computed(() => VARIANTS[key.value])
</script>

<template>
  <section class="result" :class="toneClass(look.tone)">
    <span class="badge"><NebulaIcon :name="look.icon" class="ic" /></span>
    <p v-if="look.code" class="code n-num">{{ look.code }}</p>
    <h2 class="title">{{ title ?? i18n.t(`nebula.result.${key}.title`) }}</h2>
    <p class="description">{{ description ?? i18n.t(`nebula.result.${key}.description`) }}</p>
    <div v-if="$slots.extra" class="extra slot-buttons"><slot name="extra" /></div>
    <div v-if="$slots.actions" class="actions slot-buttons"><slot name="actions" /></div>
  </section>
</template>

<style scoped src="../styles/tones.css"></style>

<style scoped src="../styles/slot-buttons.css"></style>

<style scoped>
.result {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-6) var(--sp-4);
  text-align: center;
  overflow-wrap: anywhere;
  color: var(--text);
}
.result > * {
  max-width: 100%;
}
.badge {
  display: grid;
  place-items: center;
  width: calc(var(--h-control-lg) * 1.5);
  height: calc(var(--h-control-lg) * 1.5);
  border-radius: var(--r-pill);
  background: var(--tone-bg);
  color: var(--tone-ic);
}
.ic {
  width: var(--h-control-sm);
  height: var(--h-control-sm);
}
.code {
  text-align: center;
  font-family: var(--font-display);
  font-size: var(--fs-3xl);
  font-weight: var(--fw-heavy);
  color: var(--tone-fg);
}
.title {
  font-size: var(--fs-xl);
}
.description {
  color: var(--text-2);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--sp-3);
}
</style>
