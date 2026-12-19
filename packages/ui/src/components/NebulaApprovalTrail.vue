<script lang="ts">
import type { NebulaTone } from '../utils/tones'

export interface ApprovalEntry {
  id: string | number
  approver: string
  at: Date | string
  decision: string
  decisionLabel?: string
  tone?: NebulaTone
  icon?: string
  note?: string
}
</script>

<script setup lang="ts">
import { computed } from 'vue'
import NebulaAvatar from './NebulaAvatar.vue'
import NebulaTag from './NebulaTag.vue'
import { useI18n } from '../utils/i18n'
import { stamp } from '../utils/stamp'
import { resolveState } from '../utils/stateLook'

const props = defineProps<{ entries: ApprovalEntry[]; region?: string }>()

const i18n = useI18n()
const translate = (key: string) => i18n.t(key)
const views = computed(() =>
  (Array.isArray(props.entries) ? props.entries : [])
    .filter((entry) => typeof entry === 'object' && entry !== null)
    .map((entry, index) => ({
      entry,
      index,
      approver: typeof entry.approver === 'string' && entry.approver.trim() !== '' ? entry.approver : undefined,
      stamp: stamp(entry.at, props.region),
      state: resolveState({ key: entry.decision, tone: entry.tone, label: entry.decisionLabel, icon: entry.icon }, translate),
    })),
)
</script>

<template>
  <ol v-if="views.length" class="trail" :aria-label="i18n.t('nebula.trail.label')">
    <li v-for="view in views" :key="view.index" class="entry">
      <NebulaAvatar v-if="view.approver" :name="view.approver" :size="36" />
      <div class="body">
        <span class="who">
          <span class="sr-only">{{ i18n.t('nebula.trail.approver') }}: </span>
          <span v-if="view.approver" class="name">{{ view.approver }}</span>
          <span v-else class="name none">{{ i18n.t('nebula.trail.noApprover') }}</span>
        </span>
        <span v-if="view.stamp" class="when">
          <span class="sr-only">{{ i18n.t('nebula.trail.date') }}: </span>
          <time class="n-num" :datetime="view.stamp.iso">{{ view.stamp.text }}</time>
        </span>
        <span v-if="view.state" class="decision">
          <span class="sr-only">{{ i18n.t('nebula.trail.decision') }}: </span>
          <NebulaTag :tone="view.state.tone" :icon="view.state.icon">{{ view.state.text }}</NebulaTag>
        </span>
        <p v-if="view.entry.note" class="note">
          <span class="sr-only">{{ i18n.t('nebula.trail.note') }}: </span>{{ view.entry.note }}
        </p>
      </div>
    </li>
  </ol>
  <p v-else class="empty">{{ i18n.t('nebula.trail.empty') }}</p>
</template>

<style scoped>
.trail {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--text);
}
.entry {
  display: flex;
  align-items: flex-start;
  gap: var(--sp-3);
  min-width: 0;
  min-height: var(--h-row);
}
.body {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--sp-1);
  min-width: 0;
}
.name {
  font-weight: var(--fw-bold);
  overflow-wrap: anywhere;
}
.name.none {
  color: var(--text-2);
  font-weight: var(--fw-medium);
}
.when {
  color: var(--text-3);
  font-size: var(--fs-xs);
}
.note {
  margin: 0;
  color: var(--text-2);
  font-size: var(--fs-sm);
  overflow-wrap: anywhere;
}
.empty {
  margin: 0;
  color: var(--text-2);
}
</style>
