<script setup lang="ts">
import { computed, useModel } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaSegmented from './NebulaSegmented.vue'
import NebulaSearchInput from './NebulaSearchInput.vue'
import type { IconName } from '../icons/index'
import type { DensityMode } from '../stores/density'
import { useI18n } from '../utils/i18n'
import { formatNumber } from '../utils/region'
import { toggle } from '../utils/choice'

export interface QuickFilter {
  id: string
  label: string
}
export interface BulkAction {
  id: string
  label: string
  icon?: IconName
}

const props = withDefaults(
  defineProps<{
    search?: string
    quickFilters?: QuickFilter[]
    activeFilters?: string[]
    bulkActions?: BulkAction[]
    selectedCount?: number
    density?: DensityMode
    region?: string
  }>(),
  { search: '', quickFilters: () => [], activeFilters: () => [], bulkActions: () => [], selectedCount: 0, density: 'comfortable' },
)
const emit = defineEmits<{
  'update:search': [value: string]
  search: [value: string]
  'update:activeFilters': [ids: string[]]
  'update:density': [mode: DensityMode]
  'bulk-action': [id: string]
}>()

const i18n = useI18n()
const search = useModel(props, 'search')
const activeFilters = useModel(props, 'activeFilters')
const density = useModel(props, 'density')

const active = computed(() => new Set(activeFilters.value))
const hasSelection = computed(() => props.selectedCount > 0)
const selectionText = computed(() => {
  if (!hasSelection.value) return ''
  const key = props.selectedCount === 1 ? 'selectedOne' : 'selectedMany'
  return i18n.t(`nebula.tabletoolbar.${key}`, { n: formatNumber(props.selectedCount, undefined, { region: props.region }) })
})
const densities = computed(() =>
  (['comfortable', 'compact'] as const).map((mode) => {
    const label = i18n.t(`nebula.tabletoolbar.${mode}`)
    return { value: mode, label, textLabel: label }
  }),
)

function toggleFilter(id: string) {
  activeFilters.value = toggle(activeFilters.value, id)
}
</script>

<template>
  <div class="n-toolbar" role="group" :aria-label="i18n.t('nebula.tabletoolbar.label')">
    <div class="main">
      <div class="search">
        <NebulaSearchInput
          :model-value="search"
          :label="i18n.t('nebula.tabletoolbar.search')"
          @update:model-value="search = $event"
          @search="emit('search', $event)"
        />
      </div>
      <div v-if="quickFilters.length" class="row filters" role="group" :aria-label="i18n.t('nebula.tabletoolbar.quickFilters')">
        <NebulaButton
          v-for="filter in quickFilters"
          :key="filter.id"
          class="quick"
          :class="{ on: active.has(filter.id) }"
          variant="bordered"
          size="sm"
          :icon="active.has(filter.id) ? 'check' : undefined"
          :aria-pressed="active.has(filter.id)"
          @click="toggleFilter(filter.id)"
          >{{ filter.label }}</NebulaButton
        >
      </div>
      <NebulaSegmented
        class="density"
        variant="bordered"
        :model-value="density"
        :options="densities"
        :label="i18n.t('nebula.tabletoolbar.density')"
        @update:model-value="density = $event"
      />
    </div>
    <div class="selection" :class="{ idle: !hasSelection }">
      <span class="count" role="status">{{ selectionText }}</span>
      <div v-if="hasSelection && bulkActions.length" class="row" role="group" :aria-label="i18n.t('nebula.tabletoolbar.bulkActions')">
        <NebulaButton
          v-for="action in bulkActions"
          :key="action.id"
          class="bulk"
          variant="bordered"
          size="sm"
          :icon="action.icon"
          @click="emit('bulk-action', action.id)"
          >{{ action.label }}</NebulaButton
        >
      </div>
    </div>
  </div>
</template>

<style scoped>
.n-toolbar {
  min-width: 0;
  color: var(--text);
}
.main,
.row,
.selection {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-3);
}
.row {
  min-width: 0;
  max-width: 100%;
}
.row .quick,
.row .bulk {
  max-width: 100%;
  min-width: 0;
  height: auto;
  min-height: var(--h);
  padding-block: var(--sp-1);
  white-space: normal;
  overflow-wrap: anywhere;
}
.row :deep(.btn-label) {
  min-width: 0;
}
.search {
  flex: 1 1 14rem;
  min-width: 0;
}
.quick.on {
  background: var(--primary-tint);
  box-shadow: var(--inset), var(--ring-primary);
}
.selection:not(.idle) {
  margin-top: var(--sp-3);
}
.count {
  font-size: var(--fs-sm);
  font-weight: var(--fw-strong);
  font-variant-numeric: tabular-nums;
}
</style>
