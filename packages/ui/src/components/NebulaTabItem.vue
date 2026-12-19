<script setup lang="ts">
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'
import { isClosable, type ShellTab } from '../utils/shell/tabs'
import { vCtx, type CtxSpec } from '../utils/ctx'

const props = defineProps<{
  tab: ShellTab
  selected: boolean
  focusable: boolean
  child?: boolean
  describedBy?: string
  menu: () => CtxSpec
}>()
const emit = defineEmits<{ select: []; close: []; key: [event: KeyboardEvent] }>()

const i18n = useI18n()
const context = () => props.menu()
</script>

<template>
  <div v-ctx="context" class="tab-item" :class="{ on: selected, child }" :data-item="tab.id" @auxclick.middle.prevent="emit('close')">
    <button
      type="button"
      class="tab"
      role="tab"
      :aria-selected="selected"
      :aria-describedby="describedBy"
      :tabindex="focusable ? 0 : -1"
      @click="emit('select')"
      @keydown="emit('key', $event)"
    >
      <NebulaIcon v-if="tab.icon" :name="tab.icon" :size="17" :filled="selected" />
      <span class="tab-title">{{ tab.title }}</span>
    </button>
    <button
      v-if="isClosable(tab)"
      type="button"
      class="tab-close"
      tabindex="-1"
      aria-hidden="true"
      :title="i18n.t('nebula.tabstrip.closeTab', { title: tab.title })"
      @mousedown.prevent
      @click="emit('close')"
    >
      <NebulaIcon name="close" :size="13" :stroke="3" />
    </button>
  </div>
</template>

<style scoped>
.tab-item {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--sp-1);
  max-width: var(--shell-tab-max);
  min-width: 0;
  padding-inline-end: var(--sp-2);
  border-radius: var(--r-pill);
  color: var(--text-2);
  animation: fade-in var(--dur) var(--ease-out);
}
.tab-item:hover {
  color: var(--text);
}
.tab-item.on {
  color: var(--link-strong);
}
.tab {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--sp-2);
  min-width: var(--tap);
  height: var(--h-control-sm);
  padding-inline: var(--sp-4) var(--sp-1);
  border-radius: var(--r-pill);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  white-space: nowrap;
  user-select: none;
}
.child .tab {
  padding-inline-start: var(--sp-3);
}
.child::before {
  content: '';
  align-self: center;
  width: var(--sp-2);
  height: var(--sp-2);
  margin-inline-start: var(--sp-2);
  border-bottom: calc(var(--shell-line) * 2) solid var(--divider);
  border-inline-start: calc(var(--shell-line) * 2) solid var(--divider);
  border-end-start-radius: var(--sp-1);
}
.tab:focus-visible {
  outline: 0;
}
.tab-item:has(.tab:focus-visible) {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
.tab-title {
  overflow: hidden;
  text-overflow: ellipsis;
}
.tab-close {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--tap);
  height: var(--tap);
  border-radius: 50%;
  color: var(--text-3);
}
.tab-close:hover {
  background: var(--glass-hover);
  color: var(--error-ic);
}
.tab-close:active {
  box-shadow: var(--inset);
}
</style>
