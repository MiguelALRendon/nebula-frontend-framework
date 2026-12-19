<script setup lang="ts">
import { ref, watch } from 'vue'
import TagChip from './internal/TagChip.vue'
import NebulaButton from './NebulaButton.vue'
import { useI18n } from '../utils/i18n'

export interface FilterChip {
  id: string
  label: string
  value: string
}

const props = defineProps<{ filters: FilterChip[] }>()
const emit = defineEmits<{ remove: [id: string]; clear: [] }>()

const i18n = useI18n()
const root = ref<HTMLElement | null>(null)
let pending: { ids: string[]; index: number } | null = null

function remove(id: string) {
  pending = { ids: [id], index: props.filters.findIndex((filter) => filter.id === id) }
  emit('remove', id)
}
function clear() {
  pending = { ids: props.filters.map((filter) => filter.id), index: 0 }
  emit('clear')
}

watch(
  () => props.filters.map((filter) => filter.id),
  (ids) => {
    if (!pending || pending.ids.some((id) => ids.includes(id))) return
    const { index } = pending
    pending = null
    const focused = document.activeElement
    if (focused && focused !== document.body && !root.value!.contains(focused)) return
    const buttons = root.value!.querySelectorAll<HTMLButtonElement>('.tag-chip-remove')
    const next = buttons[Math.min(index, buttons.length - 1)] ?? root.value!
    next.focus()
  },
  { flush: 'post' },
)
</script>

<template>
  <div ref="root" class="n-chips" role="group" :aria-label="i18n.t('nebula.filterchips.label')" tabindex="-1">
    <ul v-if="filters.length">
      <TagChip
        v-for="filter in filters"
        :key="filter.id"
        variant="filter"
        :label="`${filter.label}: ${filter.value}`"
        :remove-label="i18n.t('nebula.filterchips.remove', { label: filter.label })"
        @remove="remove(filter.id)"
      />
    </ul>
    <NebulaButton v-if="filters.length > 1" class="clear" variant="bordered" size="sm" @click="clear">{{ i18n.t('nebula.filterchips.clear') }}</NebulaButton>
  </div>
</template>

<style scoped>
.n-chips,
ul {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2);
  min-width: 0;
}
.n-chips {
  color: var(--text);
}
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
