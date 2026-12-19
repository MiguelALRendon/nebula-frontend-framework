<script setup lang="ts">
import { inject } from 'vue'
import NebulaAvatar from '../NebulaAvatar.vue'
import NebulaButton from '../NebulaButton.vue'
import { orgContextKey } from '../../utils/orgContext'
import type { OrgItem, OrgNode } from '../../utils/orgModel'

defineProps<{ items: OrgItem[]; root?: boolean }>()
defineSlots<{ node?: (scope: { node: Omit<OrgNode, 'parentId'>; expanded: boolean }) => unknown }>()

const context = inject(orgContextKey)!

function onSelect(item: OrgItem, event: MouseEvent): void {
  if ((event.target as Element).closest('[role="treeitem"]') === event.currentTarget) context.select(item)
}
</script>

<template>
  <ul class="level" :class="{ top: root }" :role="root ? undefined : 'group'">
    <li
      v-for="item in items"
      :key="item.key"
      class="node"
      role="treeitem"
      :data-mark="item.key"
      :tabindex="context.isTabbable(item.key) ? 0 : -1"
      :aria-level="item.depth + 1"
      :aria-setsize="item.siblings"
      :aria-posinset="item.position + 1"
      :aria-expanded="item.children.length > 0 ? context.isOpen(item.id) : undefined"
      @focus="context.focus(item.key)"
      @click="onSelect(item, $event)"
    >
      <div class="card">
        <slot name="node" :node="{ id: item.id, name: item.name, title: item.title, hue: item.hue }" :expanded="context.isOpen(item.id)">
          <span class="avatar" aria-hidden="true"><NebulaAvatar :name="item.name" :hue="item.hue" /></span>
          <span class="text">
            <span class="name">{{ item.name || context.untitled() }}</span> <span v-if="item.title" class="role">{{ item.title }}</span>
          </span>
        </slot>
        <NebulaButton
          v-if="item.children.length > 0"
          class="toggle"
          size="sm"
          variant="bordered"
          :icon="context.isOpen(item.id) ? 'down' : 'right'"
          :label="context.toggleLabel(item)"
          tabindex="-1"
          @click.stop="context.toggle(item)"
        />
      </div>
      <OrgBranch v-if="item.children.length > 0 && context.isOpen(item.id)" :items="item.children">
        <template #node="slotProps"><slot name="node" v-bind="slotProps" /></template>
      </OrgBranch>
    </li>
  </ul>
</template>

<style scoped>
.level {
  position: relative;
  display: flex;
  justify-content: center;
  margin: 0;
  padding: var(--sp-5) 0 0;
  list-style: none;
}
.level.top {
  padding-top: 0;
}
.level:not(.top)::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  height: var(--sp-5);
  border-left: var(--shell-line) solid var(--text-3);
}
.node {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--sp-5) var(--sp-2) 0;
}
.top > .node {
  padding-top: 0;
}
.top > .node::before,
.top > .node::after {
  display: none;
}
.node::before,
.node::after {
  content: '';
  position: absolute;
  top: 0;
  right: 50%;
  width: 50%;
  height: var(--sp-5);
  border-top: var(--shell-line) solid var(--text-3);
}
.node::after {
  right: auto;
  left: 50%;
  border-left: var(--shell-line) solid var(--text-3);
}
.node:first-child::before,
.node:last-child::after {
  border: 0;
}
.node:last-child::before {
  border-right: var(--shell-line) solid var(--text-3);
}
.node:only-child {
  padding-top: 0;
}
.node:only-child::before,
.node:only-child::after {
  display: none;
}
.card {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  box-sizing: border-box;
  width: var(--node-w);
  min-height: var(--h-row);
  padding: var(--sp-2) var(--sp-3);
  border-radius: var(--r-sm);
  background: var(--card);
  box-shadow: var(--card-shadow);
  color: var(--text);
  text-align: left;
  cursor: pointer;
}
.node:focus-visible {
  outline: none;
}
.node:focus-visible > .card {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
.avatar {
  display: inline-flex;
  flex: none;
}
.text {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  overflow-wrap: anywhere;
}
.name {
  color: var(--text);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
}
.role {
  color: var(--text-2);
  font-size: var(--fs-xs);
}
.toggle {
  flex: none;
}
</style>
