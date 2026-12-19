<script setup lang="ts">
import { useI18n } from '../../utils/i18n'
import type { ResolvedThreshold } from '../../utils/chartThresholds'
import NebulaIcon from '../NebulaIcon.vue'

const ICON_SIZE = 14

const props = defineProps<{ items: ResolvedThreshold[]; format: (value: number) => string; active?: ResolvedThreshold; centered?: boolean }>()
const i18n = useI18n()
</script>

<template>
  <ul class="levels" :class="{ centered: props.centered }" aria-hidden="true">
    <li v-for="item in props.items" :key="`${item.label}:${item.upTo}`" class="level" :class="{ on: item === props.active }">
      <NebulaIcon v-if="item.icon" :name="item.icon" :size="ICON_SIZE" :style="{ color: item.color }" />
      <i v-else class="swatch" :style="{ background: item.color }" />
      <span>{{ item.label }}</span>
      <small v-if="item.statusKey" class="status">{{ i18n.t(item.statusKey) }}</small>
      <small class="n-num">≤ {{ props.format(item.upTo) }}</small>
    </li>
  </ul>
</template>

<style scoped>
.levels {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2) var(--sp-4);
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--text-2);
}
.levels.centered {
  justify-content: center;
}
.level {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
}
.level.on {
  color: var(--text);
  font-weight: var(--fw-strong);
}
.swatch {
  width: var(--sp-3);
  height: var(--sp-3);
  border-radius: 50%;
}
</style>
