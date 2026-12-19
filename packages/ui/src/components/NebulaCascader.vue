<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import FieldShell from './internal/FieldShell.vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'
import { usePopoverLayer } from '../utils/popoverLayer'
import { BP, useMedia } from '../utils/useMedia'

export interface CascaderNode {
  value: string
  label: string
  children?: CascaderNode[]
  disabled?: boolean
}

const COLUMN_WIDTH = 200

const props = withDefaults(
  defineProps<{
    modelValue?: string[]
    options?: CascaderNode[]
    label: string
    placeholder?: string
    error?: string
    required?: boolean
    disabled?: boolean
  }>(),
  { modelValue: () => [], options: () => [] },
)
const emit = defineEmits<{ 'update:modelValue': [v: string[]] }>()

const i18n = useI18n()
const id = useId()
const dialogId = useId()
const button = ref<HTMLElement | null>(null)
const pop = ref<HTMLElement | null>(null)
const mobile = useMedia(BP.mobile)
const trail = ref<string[]>([])
const focusLevel = ref(0)
const focusIndex = ref(0)

const hasChildren = (node: CascaderNode): boolean => (node.children?.length ?? 0) > 0
const columns = computed(() => {
  const result: CascaderNode[][] = [props.options]
  let current = props.options
  for (const value of trail.value) {
    const next = current.find((node) => node.value === value)?.children
    if (!next || next.length === 0) break
    result.push(next)
    current = next
  }
  return result
})
const firstShown = computed(() => (mobile.value ? columns.value.length - 1 : 0))
const shown = computed(() => columns.value.slice(firstShown.value))

const layer = usePopoverLayer(button, pop, () => Math.max(button.value?.getBoundingClientRect().width || 0, shown.value.length * COLUMN_WIDTH))

watch(
  () => shown.value.length,
  () => {
    if (layer.open.value) void layer.place()
  },
)

const route = computed(() => {
  const nodes: CascaderNode[] = []
  let current = props.options
  for (const value of props.modelValue) {
    const node = current.find((item) => item.value === value)
    if (!node) return null
    nodes.push(node)
    current = node.children ?? []
  }
  return nodes.length > 0 && !hasChildren(nodes[nodes.length - 1]) ? nodes : null
})
const shownRoute = computed(() => (route.value ?? []).map((node) => node.label).join(i18n.t('nebula.cascader.separator')))
const firstEnabled = (column: CascaderNode[]): number => column.findIndex((node) => !node.disabled)
const enabledIndexes = (column: CascaderNode[]): number[] => column.flatMap((node, index) => (node.disabled ? [] : [index]))

function focusItem(): void {
  void nextTick(() => (pop.value?.querySelector<HTMLElement>(`[data-level="${focusLevel.value}"][data-index="${focusIndex.value}"]`) ?? pop.value)?.focus())
}

async function open(): Promise<void> {
  if (props.disabled || layer.open.value) return
  trail.value = route.value ? props.modelValue.slice(0, -1) : []
  focusLevel.value = trail.value.length
  const column = columns.value[focusLevel.value]
  const chosen = route.value ? column.findIndex((node) => node.value === props.modelValue[focusLevel.value]) : -1
  focusIndex.value = chosen >= 0 ? chosen : firstEnabled(column)
  await layer.show()
  focusItem()
}

function enter(level: number, index: number): void {
  const node = columns.value[level][index]
  if (!node || node.disabled) return
  if (hasChildren(node)) {
    trail.value = [...trail.value.slice(0, level), node.value]
    focusLevel.value = level + 1
    focusIndex.value = firstEnabled(columns.value[level + 1])
    focusItem()
    return
  }
  emit('update:modelValue', [...trail.value.slice(0, level), node.value])
  layer.hide()
}

function back(): void {
  const level = focusLevel.value
  if (level === 0) return
  const parent = trail.value[level - 1]
  trail.value = trail.value.slice(0, level - 1)
  focusLevel.value = level - 1
  focusIndex.value = columns.value[level - 1].findIndex((node) => node.value === parent)
  focusItem()
}

function step(delta: number): void {
  const indexes = enabledIndexes(columns.value[focusLevel.value])
  const position = indexes.indexOf(focusIndex.value)
  const next = indexes[Math.min(indexes.length - 1, Math.max(0, position + delta))]
  if (next === undefined) return
  focusIndex.value = next
  focusItem()
}

function edge(last: boolean): void {
  const indexes = enabledIndexes(columns.value[focusLevel.value])
  const target = last ? indexes[indexes.length - 1] : indexes[0]
  if (target === undefined) return
  focusIndex.value = target
  focusItem()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    layer.hide()
    return
  }
  const target = (event.target as HTMLElement).closest<HTMLElement>('[role=treeitem]')
  if (!target) {
    if (event.key !== 'ArrowLeft') return
    event.preventDefault()
    back()
    return
  }
  focusLevel.value = Number(target.dataset.level)
  focusIndex.value = Number(target.dataset.index)
  const moves: Record<string, () => void> = {
    ArrowDown: () => step(1),
    ArrowUp: () => step(-1),
    Home: () => edge(false),
    End: () => edge(true),
    ArrowRight: () => {
      if (hasChildren(columns.value[focusLevel.value][focusIndex.value])) enter(focusLevel.value, focusIndex.value)
    },
    ArrowLeft: back,
    Enter: () => enter(focusLevel.value, focusIndex.value),
    ' ': () => enter(focusLevel.value, focusIndex.value),
  }
  if (!(event.key in moves)) return
  event.preventDefault()
  moves[event.key]()
}

const selected = (level: number, node: CascaderNode): boolean => props.modelValue[level] === node.value
const expanded = (level: number, node: CascaderNode): boolean => trail.value[level] === node.value
</script>

<template>
  <FieldShell
    prefix="cs"
    :box="false"
    :label="label"
    :label-id="`${id}-label`"
    :required="required"
    :disabled="disabled"
    :invalid="!!error"
    :open="layer.open.value"
    :message-id="`${id}-note`"
    :error="error"
    error-icon="warning"
  >
    <button
      :id="id"
      ref="button"
      class="cs-field"
      type="button"
      role="combobox"
      aria-haspopup="dialog"
      :aria-expanded="layer.open.value"
      :aria-controls="layer.open.value ? dialogId : undefined"
      :aria-labelledby="`${id}-label ${id}-value`"
      :aria-required="required || undefined"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="error ? `${id}-note` : undefined"
      :disabled="disabled"
      @click="layer.open.value ? layer.hide() : open()"
      @keydown.down.prevent="open"
    >
      <span :id="`${id}-value`" class="cs-value" :class="{ 'is-empty': !shownRoute }">{{
        shownRoute || placeholder || i18n.t('nebula.cascader.placeholder')
      }}</span>
      <NebulaIcon name="down" :size="18" class="cs-chev" />
    </button>
    <template #after>
      <Teleport to="body">
        <div
          v-if="layer.open.value"
          :id="dialogId"
          ref="pop"
          class="glass n-popover cs-pop"
          :class="{ 'is-mobile': mobile }"
          role="dialog"
          tabindex="-1"
          :aria-label="i18n.t('nebula.cascader.dialog')"
          :style="
            mobile
              ? { zIndex: layer.zIndex(1) }
              : {
                  zIndex: layer.zIndex(1),
                  left: `${layer.placement.value.x}px`,
                  top: `${layer.placement.value.y}px`,
                  width: `${layer.placement.value.width}px`,
                  maxHeight: `${layer.placement.value.maxHeight}px`,
                }
          "
          @keydown="onKeydown"
        >
          <div v-if="mobile" class="cs-head">
            <button v-if="columns.length > 1" class="cs-back" type="button" @click="back">
              <NebulaIcon name="left" :size="18" />
              <span>{{ i18n.t('nebula.cascader.back') }}</span>
            </button>
            <button class="cs-close" type="button" @click="layer.hide()">
              <NebulaIcon name="close" :size="18" />
              <span>{{ i18n.t('nebula.cascader.close') }}</span>
            </button>
          </div>
          <p v-if="options.length === 0" class="n-listbox-status cs-empty" role="status">{{ i18n.t('nebula.cascader.empty') }}</p>
          <div v-else class="cs-cols">
            <ul
              v-for="(column, offset) in shown"
              :key="firstShown + offset"
              class="cs-col"
              role="tree"
              :aria-label="i18n.t('nebula.cascader.level', { n: firstShown + offset + 1 })"
            >
              <li
                v-for="(node, index) in column"
                :key="node.value"
                class="n-option cs-node"
                :class="{ 'is-selected': selected(firstShown + offset, node), 'is-open': expanded(firstShown + offset, node), 'is-off': node.disabled }"
                role="treeitem"
                :aria-level="firstShown + offset + 1"
                :aria-expanded="hasChildren(node) ? expanded(firstShown + offset, node) : undefined"
                :aria-selected="selected(firstShown + offset, node)"
                :aria-disabled="node.disabled || undefined"
                :data-level="firstShown + offset"
                :data-index="index"
                :tabindex="firstShown + offset === focusLevel && index === focusIndex ? 0 : -1"
                @click="enter(firstShown + offset, index)"
              >
                <span class="n-option-text cs-text">{{ node.label }}</span>
                <NebulaIcon v-if="hasChildren(node)" name="right" :size="16" />
                <NebulaIcon v-else-if="selected(firstShown + offset, node)" name="check" :size="16" />
              </li>
            </ul>
          </div>
        </div>
      </Teleport>
    </template>
  </FieldShell>
</template>

<style src="../styles/field-listbox.css"></style>

<style scoped>
.cs-field {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  width: 100%;
  min-height: var(--h-control);
  padding: 0 var(--sp-4);
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: var(--elev-1), var(--ring-primary);
  text-align: left;
  transition: box-shadow var(--dur);
}
.cs-field:hover:not(:disabled) {
  box-shadow: var(--elev-2), var(--ring-primary);
}
.cs.is-open .cs-field {
  box-shadow: var(--inset), var(--ring-primary);
}
.cs.is-error .cs-field {
  box-shadow: var(--elev-1), var(--ring-error);
}
.cs-value {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text);
}
.cs-value.is-empty {
  color: var(--text-2);
}
.cs-chev {
  flex: none;
  color: var(--text-2);
  transition: transform var(--dur);
}
.cs.is-open .cs-chev {
  transform: rotate(180deg);
}
.cs.is-disabled .cs-field {
  opacity: var(--op-disabled);
  cursor: not-allowed;
}
.cs-pop {
  overflow: auto;
}
.cs-pop.is-mobile {
  inset: 0;
  width: 100%;
  height: 100%;
  max-height: none;
  border-radius: 0;
}
.cs-head {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  margin-bottom: var(--sp-2);
}
.cs-back,
.cs-close {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  min-width: var(--tap);
  min-height: max(var(--tap), var(--h-control-sm));
  padding: 0 var(--sp-3);
  border-radius: var(--r-pill);
  color: var(--text);
  box-shadow: var(--ring-primary);
}
.cs-close {
  margin-left: auto;
}
.cs-back:focus-visible,
.cs-close:focus-visible {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
.cs-cols {
  display: flex;
  gap: var(--sp-2);
}
.cs-col {
  flex: 1;
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}
.cs-pop:not(.is-mobile) .cs-col + .cs-col {
  padding-left: var(--sp-2);
}
.cs-node.is-open,
.cs-node.is-selected {
  background: var(--selected-bg);
  box-shadow: var(--ring-primary);
}
.cs-node:focus-visible {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: calc(var(--focus-off) * -1);
}
</style>
