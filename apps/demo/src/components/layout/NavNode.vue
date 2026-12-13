<script setup lang="ts">
import { computed } from 'vue'
import { NIcon } from '@nebula/ui'
import type { NavItem } from './navTree'

const props = defineProps<{ item: NavItem; depth: number; collapsed: boolean; open: Record<string, boolean>; activeId: string; forceOpen: boolean }>()
const emit = defineEmits<{ go: [item: NavItem, ev: MouseEvent]; toggle: [id: string] }>()
const navMenu = () => ({
  title: props.item.label,
  items: [
    { label: 'Abrir', icon: 'external' as const, action: () => emit('go', props.item, new MouseEvent('click')) },
    ...(props.item.children?.length
      ? [{ label: props.open[props.item.id] ? 'Contraer grupo' : 'Expandir grupo', icon: 'updown' as const, action: () => emit('toggle', props.item.id) }]
      : []),
  ],
})
const hasKids = computed(() => !!props.item.children?.length)
const expanded = computed(() => props.forceOpen || props.open[props.item.id])
const isActive = computed(() => props.activeId === props.item.id)
const childActive = computed(() => hasKids.value && JSON.stringify(props.item.children).includes(`"id":"${props.activeId}"`))
</script>

<template>
  <li class="node">
    <div class="row-wrap">
      <button
        class="item"
        v-ctx="navMenu"
        :class="{ active: isActive, 'has-active': childActive && !expanded }"
        :style="{ '--d': depth }"
        :aria-current="isActive ? 'page' : undefined"
        :aria-label="collapsed ? item.label : undefined"
        @click="emit('go', item, $event)"
      >
        <NIcon v-if="item.icon" :name="item.icon" :size="20" :filled="isActive || (childActive && collapsed)" />
        <span v-else class="dot" />
        <span v-if="!collapsed" class="lbl">{{ item.label }}</span>
      </button>
      <button
        v-if="hasKids && !collapsed"
        class="chev"
        :aria-expanded="!!expanded"
        :aria-label="`${expanded ? 'Contraer' : 'Expandir'} ${item.label}`"
        @click.stop="emit('toggle', item.id)"
      >
        <NIcon name="down" :size="16" :class="{ flip: expanded }" />
      </button>
    </div>
    <Transition name="sub">
      <ul v-if="hasKids && expanded && !collapsed" class="sub" :class="`lv${depth + 1}`">
        <NavNode
          v-for="c in item.children"
          :key="c.id"
          :item="c"
          :depth="depth + 1"
          :collapsed="collapsed"
          :open="open"
          :active-id="activeId"
          :force-open="forceOpen"
          @go="(i, e) => emit('go', i, e)"
          @toggle="(id) => emit('toggle', id)"
        />
      </ul>
    </Transition>
  </li>
</template>

<style scoped>
.row-wrap {
  position: relative;
}
.item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  height: 44px;
  padding: 0 44px 0 calc(14px + var(--d) * 14px);
  border-radius: var(--r-pill);
  font-weight: var(--fw-soft);
  color: var(--text-2);
  text-align: left;
  transition:
    box-shadow var(--dur) var(--ease-out),
    transform var(--dur-spring) var(--ease-spring),
    color var(--dur),
    background var(--dur);
}
.item:hover {
  color: var(--text);
  box-shadow: var(--elev-1);
  transform: translateX(2px);
}
.item:active {
  box-shadow: var(--inset);
  transform: none;
  transition-duration: 70ms;
}
.item.active {
  color: var(--s-700);
  font-weight: var(--fw-bold);
  box-shadow: var(--inset);
  background: var(--primary-tint);
}
[data-theme='dark'] .item.active {
  color: var(--p-300);
}
.item.active .n-icon {
  color: var(--s-600);
}
[data-theme='dark'] .item.active .n-icon {
  color: var(--p-300);
}
.has-active {
  color: var(--text);
}
.has-active::after {
  content: '';
  position: absolute;
  right: 48px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--primary-lo);
}
.lbl {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.5;
  margin: 0 7px;
}
.chev {
  position: absolute;
  right: 6px;
  top: 6px;
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: var(--text-3);
  transition:
    box-shadow var(--dur),
    color var(--dur);
}
.chev:hover {
  color: var(--text);
  box-shadow: var(--elev-1);
}
.chev:active {
  box-shadow: var(--inset);
}
.chev .n-icon {
  transition: transform 420ms var(--ease-spring);
}
.chev .flip {
  transform: rotate(180deg);
}
.sub {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 2px 0 2px 0;
  overflow: hidden;
}
.sub-enter-active,
.sub-leave-active {
  transition:
    max-height 420ms var(--ease-out),
    opacity 200ms;
  max-height: 400px;
}
.sub-enter-from,
.sub-leave-to {
  max-height: 0;
  opacity: 0;
}
.item[style*='--d: 1'],
.item[style*='--d: 2'] {
  height: 38px;
  font-size: var(--fs-sm);
}
.collapsed-only {
  display: none;
}
:host {
  display: block;
}
</style>
