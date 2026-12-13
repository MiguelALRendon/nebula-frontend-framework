<script lang="ts">
export interface PageHeaderStatus {
  id: string
  label?: string
}
</script>

<script setup lang="ts">
import { computed, watch } from 'vue'
import NBadge from './NBadge.vue'
import NebulaBreadcrumb, { type BreadcrumbItem } from './NebulaBreadcrumb.vue'
import type { IconName } from '../icons'
import { useI18n } from '../utils/i18n'
import { hasStatus, resolveStatus } from '../utils/status'

const props = withDefaults(defineProps<{ title: string; status?: PageHeaderStatus; breadcrumb?: BreadcrumbItem[]; headingLevel?: 1 | 2 }>(), {
  status: undefined,
  breadcrumb: undefined,
  headingLevel: 1,
})

const i18n = useI18n()

const known = computed(() => !!props.status && hasStatus(props.status.id))

const badge = computed(() => {
  if (!props.status) return undefined
  if (!known.value) return props.status.label ? { tone: 'info' as const, icon: undefined, label: props.status.label } : undefined
  const { tone, icon, labelKey } = resolveStatus(props.status.id)
  return { tone, icon: icon as IconName, label: props.status.label ?? i18n.t(labelKey) }
})

watch(
  () => (known.value ? undefined : props.status?.id),
  (id) => {
    if (id !== undefined) console.warn(`NebulaPageHeader: sub-estado fuera del catálogo: ${id}. Regístralo con registerStatuses.`)
  },
  { immediate: true },
)
</script>

<template>
  <header class="n-page-header">
    <slot name="breadcrumb">
      <NebulaBreadcrumb v-if="props.breadcrumb?.length" :items="props.breadcrumb" />
    </slot>
    <div class="ph-row">
      <div class="ph-title">
        <component :is="`h${props.headingLevel}`" class="ph-heading">{{ props.title }}</component>
        <slot name="status">
          <NBadge v-if="badge" :tone="badge.tone" :icon="badge.icon">{{ badge.label }}</NBadge>
        </slot>
      </div>
      <div v-if="$slots.actions" class="ph-actions" role="group" :aria-label="i18n.t('nebula.nebulapageheader.actions')">
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>

<style scoped>
.n-page-header {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  min-width: 0;
  color: var(--text);
}
.ph-row,
.ph-title,
.ph-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-3);
}
.ph-title {
  flex: 1 1 calc(var(--sp-9) * 5);
  min-width: 0;
}
.ph-title :deep(.badge) {
  max-width: 100%;
  height: auto;
  min-height: var(--tap);
  padding-block: var(--sp-1);
  overflow-wrap: anywhere;
  white-space: normal;
}
.ph-title :deep(.badge .n-icon) {
  flex: none;
}
.ph-heading {
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: var(--fs-2xl);
}
.ph-actions {
  justify-content: flex-end;
  margin-inline-start: auto;
}
@media (max-width: 720px) {
  .ph-title {
    flex-basis: 100%;
  }
  .ph-heading {
    font-size: var(--fs-xl);
  }
  .ph-actions {
    justify-content: flex-start;
    margin-inline-start: 0;
  }
}
</style>
