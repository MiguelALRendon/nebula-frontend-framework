<script lang="ts">
import type { IconName } from '../../icons'

export interface TabsItem {
  id: string
  label: string
  icon?: IconName
  disabled?: boolean
}
</script>

<script setup lang="ts">
import NebulaIcon from '../NebulaIcon.vue'

const props = defineProps<{ item: TabsItem; selected: boolean; focusable: boolean; tabId: string; panelId: string }>()
const emit = defineEmits<{ select: []; key: [event: KeyboardEvent] }>()
</script>

<template>
  <button
    :id="props.tabId"
    type="button"
    class="pt-tab"
    :class="{ on: props.selected }"
    role="tab"
    :data-item="props.item.id"
    :aria-selected="props.selected"
    :aria-controls="props.selected ? props.panelId : undefined"
    :tabindex="props.focusable ? 0 : -1"
    :disabled="props.item.disabled"
    @click="emit('select')"
    @keydown="emit('key', $event)"
  >
    <NebulaIcon v-if="props.item.icon" :name="props.item.icon" :size="17" :filled="props.selected" />
    <span class="pt-label">{{ props.item.label }}</span>
  </button>
</template>

<style scoped>
.pt-tab {
  position: relative;
  z-index: 1;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: var(--sp-2);
  min-width: var(--tap);
  min-height: max(var(--tap), var(--h-control-sm));
  padding-inline: var(--sp-4);
  border-radius: var(--r-pill);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  white-space: nowrap;
  user-select: none;
  color: var(--text-2);
  transition: color var(--dur);
}
.pt-tab:hover:not(:disabled) {
  color: var(--text);
  background: var(--glass-hover);
}
.pt-tab:active:not(:disabled) {
  box-shadow: var(--inset);
}
.pt-tab.on,
.pt-tab.on:hover {
  color: var(--link-strong);
  background: none;
}
.pt-tab:disabled {
  opacity: var(--op-disabled);
  cursor: not-allowed;
}
</style>
