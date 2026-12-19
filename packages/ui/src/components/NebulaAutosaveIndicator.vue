<script lang="ts">
export type AutosaveStatus = 'idle' | 'saving' | 'saved' | 'error'

export interface NebulaAutosaveIndicatorProps {
  status: AutosaveStatus
  savedAt?: Date
  enabled?: boolean
}

const SUB_STATUS = new Map<AutosaveStatus, string>([
  ['saving', 'guardando'],
  ['saved', 'guardado'],
  ['error', 'fallido'],
])

const REGIONS = [
  { role: 'status', live: 'polite', urgent: false },
  { role: 'alert', live: undefined, urgent: true },
] as const
</script>

<script setup lang="ts">
import { computed } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'
import { formatDate } from '../utils/region'
import { resolveStatus } from '../utils/status'

const props = withDefaults(defineProps<NebulaAutosaveIndicatorProps>(), { savedAt: undefined, enabled: true })
const emit = defineEmits<{ retry: [] }>()
const i18n = useI18n()

const current = computed(() => {
  const id = SUB_STATUS.get(props.status)
  return id ? { ...resolveStatus(id), urgent: props.status === 'error' } : undefined
})
const time = computed(() => (props.status === 'saved' && props.savedAt ? formatDate(props.savedAt, { hour: '2-digit', minute: '2-digit' }) : ''))
</script>

<template>
  <div v-if="enabled" class="n-autosave">
    <p v-for="region in REGIONS" :key="region.role" class="as-region" :role="region.role" :aria-live="region.live">
      <span v-if="current && current.urgent === region.urgent" class="as-state" :class="`is-${current.tone}`">
        <NebulaIcon :name="current.icon" :size="16" />
        <span class="as-label">{{ i18n.t(`nebula.autosave.${status}`) }}</span>
        <time v-if="time" class="as-time n-num" :datetime="savedAt!.toISOString()">{{ time }}</time>
      </span>
    </p>
    <NebulaButton v-if="status === 'error'" class="as-retry" size="sm" variant="bordered" @click="emit('retry')">
      {{ i18n.t('nebula.autosave.retry') }}
    </NebulaButton>
  </div>
</template>

<style scoped>
.n-autosave {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  column-gap: var(--sp-3);
  min-height: var(--h-control-sm);
  font-size: var(--fs-sm);
}
.as-region {
  margin: 0;
}
.as-state {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
}
.as-state.is-info {
  color: var(--info-fg);
}
.as-state.is-info .n-icon {
  color: var(--info-ic);
}
.as-state.is-success {
  color: var(--success-fg);
}
.as-state.is-success .n-icon {
  color: var(--success-ic);
}
.as-state.is-error {
  color: var(--error-fg);
}
.as-state.is-error .n-icon {
  color: var(--error-ic);
}
</style>
