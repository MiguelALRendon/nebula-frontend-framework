<script lang="ts">
export interface NebulaFormSectionProps {
  title: string
  description?: string
  showDescription?: boolean
  columns?: 1 | 2 | 3
}
</script>

<script setup lang="ts">
import { computed, useId } from 'vue'
import { clamp } from '../utils/number'

const MIN_COLUMNS = 1
const MAX_COLUMNS = 3

const props = defineProps<NebulaFormSectionProps>()
const titleId = useId()
const columnCount = computed(() => clamp(Math.trunc(props.columns ?? MIN_COLUMNS) || MIN_COLUMNS, MIN_COLUMNS, MAX_COLUMNS))
</script>

<template>
  <section class="n-form-section" :aria-labelledby="titleId">
    <header class="fs-head">
      <h3 :id="titleId" class="fs-title">{{ title }}</h3>
      <p v-if="showDescription && description" class="fs-description">{{ description }}</p>
    </header>
    <div class="fs-grid" :class="`cols-${columnCount}`">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.n-form-section {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  min-width: 0;
}
.fs-head {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  padding-left: var(--sp-4);
}
.fs-title {
  font-size: var(--fs-lg);
  overflow-wrap: anywhere;
}
.fs-description {
  font-size: var(--fs-sm);
  color: var(--text-2);
}
.fs-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: var(--sp-4);
}
.fs-grid.cols-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.fs-grid.cols-3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
@media (max-width: 720px) {
  .fs-grid.cols-2,
  .fs-grid.cols-3 {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
