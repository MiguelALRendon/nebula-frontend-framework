<script setup lang="ts">
import { computed } from 'vue'
import NebulaIcon from './NebulaIcon.vue'

const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    meta?: string | number
    metaNumeric?: boolean
    selected?: boolean
    disabled?: boolean
    clickable?: boolean
  }>(),
  { metaNumeric: undefined },
)
const emit = defineEmits<{ click: [event: MouseEvent] }>()

const numeric = computed(() => props.metaNumeric ?? typeof props.meta === 'number')
</script>

<template>
  <div class="n-list-item" :class="{ selected, disabled, clickable }" :aria-disabled="disabled ? 'true' : undefined">
    <div v-if="$slots.avatar" class="li-avatar">
      <slot name="avatar" />
    </div>
    <component
      :is="clickable ? 'button' : 'div'"
      class="li-main"
      :type="clickable ? 'button' : undefined"
      :disabled="clickable ? disabled : undefined"
      @click="clickable && emit('click', $event)"
    >
      <span class="li-title">{{ title }}</span>
      <span v-if="subtitle" class="li-subtitle">{{ subtitle }}</span>
    </component>
    <div v-if="$slots.status" class="li-status">
      <slot name="status" />
    </div>
    <span v-if="meta !== undefined" class="li-meta" :class="{ 'n-num': numeric }">{{ meta }}</span>
    <NebulaIcon v-if="selected" class="li-check" name="check" :size="18" />
    <div v-if="$slots.actions" class="li-actions slot-buttons">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped src="../styles/slot-buttons.css"></style>

<style scoped>
.n-list-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2) var(--sp-3);
  min-height: var(--h-row);
  padding: var(--sp-2) var(--sp-4);
  color: var(--text);
}
.disabled {
  opacity: var(--op-disabled-item);
}
.li-avatar {
  display: flex;
  flex: none;
}
.li-main {
  display: flex;
  flex: 1 1 8rem;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  min-width: 0;
  min-height: var(--tap);
  text-align: left;
  overflow-wrap: anywhere;
}
button.li-main {
  border-radius: var(--r-sm);
}
button.li-main:hover {
  color: var(--link-strong);
}
button.li-main:active {
  transform: scale(var(--press-scale));
}
button.li-main:disabled {
  color: inherit;
  cursor: default;
  transform: none;
}
.li-title {
  font-weight: var(--fw-medium);
}
.li-subtitle {
  color: var(--text-2);
  font-size: var(--fs-sm);
}
.li-status {
  flex: none;
}
.li-meta {
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--text-2);
  font-size: var(--fs-sm);
}
.li-check {
  color: var(--link);
}
.li-actions {
  display: flex;
  flex: 0 1 auto;
  align-items: center;
  gap: var(--sp-2);
}
</style>
