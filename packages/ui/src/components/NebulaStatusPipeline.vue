<script lang="ts">
import type { NebulaTone } from '../utils/tones'

export interface PipelineStage {
  id: string
  label: string
  state?: string
  stateLabel?: string
  tone?: NebulaTone
  icon?: string
}
</script>

<script setup lang="ts">
import { computed } from 'vue'
import NebulaTag from './NebulaTag.vue'
import { useI18n } from '../utils/i18n'
import { resolveState } from '../utils/stateLook'

const props = defineProps<{ stages: PipelineStage[]; current: string }>()

const i18n = useI18n()
const translate = (key: string) => i18n.t(key)
const views = computed(() => {
  const list = (Array.isArray(props.stages) ? props.stages : []).filter((stage) => typeof stage === 'object' && stage !== null)
  const position = list.findIndex((stage) => stage.id === props.current)
  return list.map((stage, index) => ({
    stage,
    index,
    isCurrent: index === position,
    isPast: position >= 0 && index < position,
    state: resolveState({ key: stage.state, tone: stage.tone, label: stage.stateLabel, icon: stage.icon }, translate),
    spoken: i18n.t(index === position ? 'nebula.pipeline.stageCurrent' : 'nebula.pipeline.stage', { n: index + 1, total: list.length }),
  }))
})
</script>

<template>
  <div v-if="views.length" class="host">
    <ol class="pipeline" :aria-label="i18n.t('nebula.pipeline.label')">
      <li
        v-for="view in views"
        :key="view.index"
        class="stage"
        :class="{ 'is-current': view.isCurrent, 'is-past': view.isPast }"
        :aria-current="view.isCurrent ? 'step' : undefined"
      >
        <slot name="stage" :stage="view.stage" :index="view.index" :current="view.isCurrent">
          <span class="marker n-num" aria-hidden="true">{{ view.index + 1 }}</span>
          <span class="text">
            <span class="sr-only">{{ view.spoken }}. </span>
            <span class="label">{{ view.stage.label }}</span>
            <NebulaTag v-if="view.state" :tone="view.state.tone" :icon="view.state.icon">{{ view.state.text }}</NebulaTag>
          </span>
        </slot>
      </li>
    </ol>
  </div>
  <p v-else class="empty">{{ i18n.t('nebula.pipeline.empty') }}</p>
</template>

<style scoped>
.host {
  container-type: inline-size;
  min-width: 0;
}
.pipeline {
  display: flex;
  flex-direction: row;
  gap: var(--sp-3);
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--text);
}
.stage {
  --bar: var(--divider);
  position: relative;
  display: flex;
  flex: 1 1 0;
  align-items: flex-start;
  gap: var(--sp-3);
  min-width: 0;
  padding-block-start: var(--sp-4);
}
.stage::before {
  content: '';
  position: absolute;
  inset-block-start: 0;
  inset-inline: 0;
  height: var(--sp-1);
  border-radius: var(--r-pill);
  background: var(--bar);
}
.stage.is-past {
  --bar: var(--p-500);
}
.stage.is-current {
  --bar: var(--link);
}
.marker {
  display: grid;
  flex: none;
  place-items: center;
  width: max(var(--tap), var(--h-control-sm));
  height: max(var(--tap), var(--h-control-sm));
  border-radius: var(--r-pill);
  background: var(--card-sunken);
  color: var(--text-2);
  font-weight: var(--fw-bold);
  text-align: center;
}
.is-current .marker {
  background: var(--primary-tint);
  color: var(--link-strong);
  outline: calc(var(--sp-1) / 2) solid var(--link);
}
.text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--sp-1);
  min-width: 0;
}
.label {
  overflow-wrap: anywhere;
}
.is-current .label {
  font-weight: var(--fw-heavy);
}
.empty {
  margin: 0;
  color: var(--text-2);
}
@container (max-width: 480px) {
  .pipeline {
    flex-direction: column;
  }
  .stage {
    flex: none;
    padding-block-start: 0;
    padding-inline-start: var(--sp-4);
  }
  .stage::before {
    inset-block: 0;
    inset-inline: auto;
    inset-inline-start: 0;
    width: var(--sp-1);
    height: auto;
  }
}
</style>
