<script lang="ts">
export interface StepItem {
  id: string
  label: string
  description?: string
  error?: boolean
}
</script>

<script setup lang="ts">
import { computed } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import type { IconName } from '../icons'
import { useI18n } from '../utils/i18n'
import { resolveStatus } from '../utils/status'

const props = defineProps<{ steps: StepItem[]; current: number }>()

const STATUS = { completed: 'completado', current: 'en-proceso', error: 'fallido' } as const

const i18n = useI18n()

function stateOf(step: StepItem, index: number): keyof typeof STATUS | undefined {
  if (step.error) return 'error'
  if (index < props.current) return 'completed'
  return index === props.current ? 'current' : undefined
}

const views = computed(() =>
  props.steps.map((step, index) => {
    const state = stateOf(step, index)
    const status = state ? resolveStatus(STATUS[state]) : undefined
    return { step, index, state, tone: status?.tone, icon: status?.icon as IconName | undefined }
  }),
)
</script>

<template>
  <ol class="n-steps">
    <li
      v-for="view in views"
      :key="view.step.id"
      :class="[`is-${view.state ?? 'pending'}`, view.tone ? `tone-${view.tone}` : '']"
      :aria-current="view.index === props.current ? 'step' : undefined"
    >
      <span class="st-marker" aria-hidden="true">
        <NebulaIcon v-if="view.icon" :name="view.icon" :size="18" />
        <span v-else class="n-num">{{ view.index + 1 }}</span>
      </span>
      <span class="st-text">
        <span class="st-meta">
          <span class="st-position n-num">{{ i18n.t('nebula.nebulasteps.position', { n: view.index + 1, m: props.steps.length }) }}</span>
          <span v-if="view.state" class="st-state">{{ i18n.t(`nebula.nebulasteps.${view.state}`) }}</span>
        </span>
        <span class="st-label">{{ view.step.label }}</span>
        <span v-if="view.step.description" class="st-description">{{ view.step.description }}</span>
      </span>
    </li>
  </ol>
</template>

<style scoped>
.n-steps {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-3);
  color: var(--text);
}
.n-steps li {
  --st-bg: var(--surface);
  --st-fg: var(--text-2);
  --st-bar: var(--divider);
  position: relative;
  display: flex;
  flex: 1 1 calc(var(--sp-9) * 3);
  align-items: flex-start;
  gap: var(--sp-3);
  min-width: 0;
  min-height: var(--tap);
  padding-block-start: var(--sp-4);
}
.n-steps li::before {
  content: '';
  position: absolute;
  inset-block-start: 0;
  inset-inline: 0;
  height: var(--sp-1);
  border-radius: var(--r-pill);
  background: var(--st-bar);
}
.n-steps li.tone-success {
  --st-bg: var(--success-bg);
  --st-fg: var(--success-fg);
  --st-bar: var(--success-em);
}
.n-steps li.tone-info {
  --st-bg: var(--info-bg);
  --st-fg: var(--info-fg);
  --st-bar: var(--info-em);
}
.n-steps li.tone-error {
  --st-bg: var(--error-bg);
  --st-fg: var(--error-fg);
  --st-bar: var(--error-em);
}
.st-marker {
  display: grid;
  flex: none;
  place-items: center;
  width: max(var(--tap), var(--h-control-sm));
  height: max(var(--tap), var(--h-control-sm));
  border-radius: 50%;
  background: var(--st-bg);
  color: var(--st-fg);
  box-shadow: var(--ring-control);
  font-weight: var(--fw-bold);
}
.st-text {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
  min-width: 0;
  overflow-wrap: anywhere;
}
.st-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
  font-size: var(--fs-xs);
  color: var(--text-2);
}
.st-state {
  color: var(--st-fg);
  font-weight: var(--fw-bold);
}
.st-label {
  font-size: var(--fs-md);
  font-weight: var(--fw-medium);
}
.st-description {
  font-size: var(--fs-sm);
  color: var(--text-2);
}
@media (max-width: 720px) {
  .n-steps {
    flex-direction: column;
  }
  .n-steps li {
    flex: none;
    padding-block-start: 0;
    padding-inline-start: var(--sp-4);
  }
  .n-steps li::before {
    inset-block: 0;
    inset-inline-end: auto;
    width: var(--sp-1);
    height: auto;
  }
}
</style>
