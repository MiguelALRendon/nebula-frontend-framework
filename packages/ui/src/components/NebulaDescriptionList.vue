<script lang="ts">
export interface DescriptionItem {
  term: string
  value: string | number
  numeric?: boolean
}
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { BP, useMedia } from '../utils/useMedia'

const props = withDefaults(defineProps<{ items: DescriptionItem[]; columns?: 1 | 2 | 3 }>(), { columns: 1 })

const mobile = useMedia(BP.mobile)
const shown = computed(() => (mobile.value ? 1 : props.columns))
</script>

<template>
  <dl class="n-dl" :style="{ '--cols': shown }">
    <div v-for="(item, index) in items" :key="index" class="dl-pair">
      <dt>{{ item.term }}</dt>
      <dd :class="{ 'n-num': item.numeric ?? typeof item.value === 'number' }">
        <slot name="value" :item="item" :index="index">{{ item.value }}</slot>
      </dd>
    </div>
  </dl>
</template>

<style scoped>
.n-dl {
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  gap: var(--sp-4) var(--sp-6);
  margin: 0;
  color: var(--text);
}
.dl-pair {
  display: grid;
  gap: var(--sp-1);
  align-content: start;
  min-width: 0;
}
dt {
  color: var(--text-2);
  font-size: var(--fs-sm);
  overflow-wrap: anywhere;
}
dd {
  margin: 0;
  overflow-wrap: anywhere;
}
</style>
