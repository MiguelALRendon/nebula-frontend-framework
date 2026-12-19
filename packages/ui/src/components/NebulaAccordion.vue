<script lang="ts">
export interface AccordionItem {
  id: string
  title: string
  disabled?: boolean
}
</script>

<script setup lang="ts">
import { ref, useId } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import { domId } from '../utils/domId'
import { rovingTarget } from '../utils/roving'

const props = defineProps<{ items: AccordionItem[]; modelValue: string[]; multiple?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [v: string[]] }>()

const uid = useId()
const root = ref<HTMLElement | null>(null)
const headId = (id: string) => domId(uid, 'head', id)
const panelId = (id: string) => domId(uid, 'panel', id)
const isOpen = (id: string) => props.modelValue.includes(id)

function toggle(id: string): void {
  const opened = props.multiple ? [...props.modelValue, id] : [id]
  emit('update:modelValue', isOpen(id) ? props.modelValue.filter((other) => other !== id) : opened)
}

function keydown(id: string, event: KeyboardEvent): void {
  const enabled = props.items.filter((item) => !item.disabled)
  const next = rovingTarget(enabled, id, event.key, 'vertical')
  if (!next) return
  event.preventDefault()
  root.value?.querySelector<HTMLElement>(`[id="${headId(next.id)}"]`)?.focus()
}
</script>

<template>
  <div ref="root" class="n-accordion">
    <section v-for="item in props.items" :key="item.id" class="ac-section" :class="{ open: isOpen(item.id) }">
      <h3 class="ac-heading">
        <button
          :id="headId(item.id)"
          type="button"
          class="ac-head"
          :aria-expanded="isOpen(item.id)"
          :aria-controls="panelId(item.id)"
          :disabled="item.disabled"
          @click="toggle(item.id)"
          @keydown="keydown(item.id, $event)"
        >
          <span class="ac-title">{{ item.title }}</span>
          <NebulaIcon name="down" :size="18" class="ac-chevron" />
        </button>
      </h3>
      <div :id="panelId(item.id)" class="ac-panel" role="region" :aria-labelledby="headId(item.id)" :inert="!isOpen(item.id)">
        <div class="ac-clip">
          <div class="ac-body">
            <slot :name="`panel-${item.id}`" />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.n-accordion {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
  color: var(--text);
}
.ac-heading {
  font-size: var(--fs-md);
}
.ac-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  width: 100%;
  min-height: max(var(--tap), var(--h-control));
  padding: var(--sp-2) var(--sp-4);
  border-radius: var(--r-md);
  background: var(--surface);
  box-shadow: var(--elev-1), var(--ring-primary);
  text-align: start;
  overflow-wrap: anywhere;
}
.ac-head:hover:not(:disabled) {
  box-shadow: var(--elev-2), var(--ring-primary);
}
.ac-head:active:not(:disabled) {
  box-shadow: var(--inset), var(--ring-primary);
}
.ac-head:disabled {
  opacity: var(--op-disabled);
  cursor: not-allowed;
}
.ac-title {
  min-width: 0;
}
.ac-chevron {
  flex: none;
  color: var(--link-strong);
  transition: transform var(--dur) var(--ease-out);
}
.open .ac-chevron {
  transform: rotate(180deg);
}
.ac-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows var(--dur-spring) var(--ease-spring);
}
.open .ac-panel {
  grid-template-rows: 1fr;
}
.ac-clip {
  min-height: 0;
  overflow: hidden;
}
.ac-body {
  padding: var(--sp-4);
}
</style>
