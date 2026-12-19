<script lang="ts">
import type { NebulaTone } from '../utils/tones'

export interface TimelineItem {
  id: string | number
  type: string
  title: string
  description?: string
  at: Date | string
  icon?: string
  tone?: NebulaTone
  substate?: string
  stateLabel?: string
}
</script>

<script setup lang="ts">
import { computed } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import NebulaTag from './NebulaTag.vue'
import { icons } from '../icons'
import { useI18n } from '../utils/i18n'
import { stamp } from '../utils/stamp'
import { resolveState } from '../utils/stateLook'
import { toneClass } from '../utils/tones'

const props = defineProps<{ items: TimelineItem[]; region?: string }>()

const i18n = useI18n()
const translate = (key: string) => i18n.t(key)
const views = computed(() =>
  (Array.isArray(props.items) ? props.items : [])
    .filter((item) => typeof item === 'object' && item !== null)
    .map((item, index) => ({
      item,
      index,
      icon: typeof item.icon === 'string' && item.icon in icons ? item.icon : undefined,
      stamp: stamp(item.at, props.region),
      state: resolveState({ key: item.substate, tone: item.tone, label: item.stateLabel }, translate),
      tone: item.tone === undefined ? '' : toneClass(item.tone),
    })),
)
</script>

<template>
  <ol v-if="views.length" class="timeline" :aria-label="i18n.t('nebula.timeline.label')">
    <li v-for="view in views" :key="view.index" class="node" :data-type="view.item.type">
      <span class="marker" :class="[view.tone, { neutral: !view.tone }]" aria-hidden="true">
        <NebulaIcon v-if="view.icon" :name="view.icon" class="marker-ic" />
        <span v-else class="dot" />
      </span>
      <div class="body">
        <slot name="item" :item="view.item" :index="view.index">
          <span class="title">{{ view.item.title }}</span>
          <NebulaTag v-if="view.state" :tone="view.state.tone" :icon="view.state.icon">{{ view.state.text }}</NebulaTag>
          <p v-if="view.item.description" class="desc">{{ view.item.description }}</p>
          <time v-if="view.stamp" class="when n-num" :datetime="view.stamp.iso">{{ view.stamp.text }}</time>
        </slot>
      </div>
    </li>
  </ol>
  <p v-else class="empty">{{ i18n.t('nebula.timeline.empty') }}</p>
</template>

<style scoped src="../styles/tones.css"></style>

<style scoped>
.timeline {
  display: flex;
  flex-direction: column;
  gap: var(--sp-5);
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--text);
}
.node {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: var(--sp-4);
  min-width: 0;
}
.node:not(:last-child)::before {
  content: '';
  position: absolute;
  inset-block: var(--h-control-sm) calc(var(--sp-5) * -1);
  inset-inline-start: calc(var(--h-control-sm) / 2 - var(--sp-1) / 4);
  width: calc(var(--sp-1) / 2);
  background: var(--divider);
}
.marker {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--h-control-sm);
  height: var(--h-control-sm);
  border-radius: var(--r-pill);
  background: var(--tone-bg);
  color: var(--tone-ic);
  box-shadow: var(--ring-control);
}
.marker.neutral {
  background: var(--card-sunken);
  color: var(--text-2);
}
.marker-ic {
  width: calc(var(--h-control-sm) * 0.5);
  height: calc(var(--h-control-sm) * 0.5);
}
.dot {
  width: var(--sp-2);
  height: var(--sp-2);
  border-radius: var(--r-pill);
  background: currentColor;
}
.body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--sp-1);
  min-width: 0;
  padding-block-start: var(--sp-1);
}
.title {
  font-weight: var(--fw-bold);
  overflow-wrap: anywhere;
}
.desc {
  margin: 0;
  color: var(--text-2);
  font-size: var(--fs-sm);
  overflow-wrap: anywhere;
}
.when {
  color: var(--text-3);
  font-size: var(--fs-xs);
  text-align: start;
}
.empty {
  margin: 0;
  color: var(--text-2);
}
</style>
