<script setup lang="ts">
import { computed } from 'vue'
import NebulaSkeleton from './NebulaSkeleton.vue'
import { useI18n } from '../utils/i18n'

const KINDS = ['list', 'card', 'table', 'form'] as const
const CELLS = 4

const props = withDefaults(defineProps<{ kind?: (typeof KINDS)[number]; rows?: number; label?: string }>(), { kind: 'list', rows: 3 })
const i18n = useI18n()
const layout = computed(() => (KINDS.includes(props.kind) ? props.kind : 'list'))
const count = computed(() => (Number.isFinite(props.rows) ? Math.max(1, Math.floor(props.rows)) : 1))
</script>

<template>
  <div class="skeleton-group" :class="`k-${layout}`" role="status" aria-busy="true">
    <span class="sr-only">{{ label ?? i18n.t('nebula.skeleton.loading') }}</span>
    <template v-if="layout === 'card'">
      <NebulaSkeleton class="media" h="calc(var(--h-row) * 2)" r="var(--r-md)" />
      <NebulaSkeleton w="60%" h="var(--sp-5)" />
      <NebulaSkeleton h="var(--sp-3)" />
      <NebulaSkeleton w="80%" h="var(--sp-3)" />
    </template>
    <template v-else-if="layout === 'table'">
      <div class="row head">
        <NebulaSkeleton v-for="cell in CELLS" :key="cell" h="var(--sp-4)" />
      </div>
      <div v-for="row in count" :key="row" class="row body">
        <NebulaSkeleton v-for="cell in CELLS" :key="cell" h="var(--sp-3)" />
      </div>
    </template>
    <template v-else-if="layout === 'form'">
      <div v-for="row in count" :key="row" class="field">
        <NebulaSkeleton w="35%" h="var(--sp-3)" />
        <NebulaSkeleton h="var(--h-control)" r="var(--r-md)" />
      </div>
    </template>
    <template v-else>
      <div v-for="row in count" :key="row" class="row item">
        <NebulaSkeleton class="avatar" w="var(--h-control-sm)" h="var(--h-control-sm)" />
        <div class="lines">
          <NebulaSkeleton w="55%" h="var(--sp-3)" />
          <NebulaSkeleton w="85%" h="var(--sp-2)" />
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.skeleton-group {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
  width: 100%;
}
.row {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  min-height: var(--h-row);
}
.row > * {
  flex: 1;
  min-width: 0;
}
.item > .avatar {
  flex: none;
}
.lines,
.field {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}
</style>
