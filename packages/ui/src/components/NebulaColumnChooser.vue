<script setup lang="ts">
import { ref, useId, useModel } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaCheckbox from './NebulaCheckbox.vue'
import DragGrip from './internal/DragGrip.vue'
import { isFixed, selectionOf, setVisible, type ColumnChoice, type ColumnSelection } from '../utils/columns'
import { useI18n } from '../utils/i18n'
import { moveItem } from '../utils/list'
import { moveAndRefocus, type MoveWay } from '../utils/moveAndRefocus'
import { useReorderDrag } from '../utils/useReorderDrag'

const props = defineProps<{ columns: ColumnChoice[] }>()
const emit = defineEmits<{
  'update:columns': [columns: ColumnChoice[]]
  change: [selection: ColumnSelection]
  reset: []
}>()

const i18n = useI18n()
const titleId = useId()
const columns = useModel(props, 'columns')
const list = ref<HTMLElement | null>(null)
const announcement = ref('')

const items = () => Array.from(list.value!.querySelectorAll<HTMLElement>('li'))
const { dragging, over, start } = useReorderDrag(items, (key, index) => move(key, index))

function apply(next: ColumnChoice[]) {
  columns.value = next
  emit('change', selectionOf(next))
}
function show(key: string, visible: boolean) {
  apply(setVisible(columns.value, key, visible))
}
function move(key: string, target: number): boolean {
  const from = columns.value.findIndex((column) => column.key === key)
  const next = moveItem(columns.value, from, target)
  if (next === columns.value) return false
  const position = next.findIndex((column) => column.key === key)
  announcement.value = i18n.t('nebula.columnchooser.position', { column: next[position].label, n: position + 1 })
  apply(next)
  return true
}
function step(key: string, way: MoveWay) {
  const from = columns.value.findIndex((column) => column.key === key)
  const row = () => items().find((item) => item.dataset.key === key)
  return moveAndRefocus(
    () => move(key, way === 'up' ? from - 1 : from + 1),
    way,
    (target) => row()?.querySelector<HTMLButtonElement>(`[data-move="${target}"]`),
  )
}
</script>

<template>
  <div class="n-chooser" role="group" :aria-labelledby="titleId">
    <div class="head">
      <span :id="titleId" class="title">{{ i18n.t('nebula.columnchooser.title') }}</span>
      <NebulaButton class="reset" variant="bordered" size="sm" @click="emit('reset')">{{ i18n.t('nebula.columnchooser.reset') }}</NebulaButton>
    </div>
    <ul ref="list">
      <li
        v-for="(column, index) in columns"
        :key="column.key"
        :data-key="column.key"
        :class="{ dragging: dragging === column.key, over: over === index && dragging !== column.key }"
      >
        <DragGrip icon="menu" :dragging="dragging === column.key" @pointerdown="start($event, column.key)" />
        <NebulaCheckbox
          :model-value="column.visible"
          :label="column.label"
          :disabled="isFixed(columns, column)"
          @update:model-value="show(column.key, $event)"
        />
        <span class="name" aria-hidden="true">{{ column.label }}</span>
        <span class="moves">
          <NebulaButton
            class="move"
            variant="bordered"
            size="sm"
            icon="up"
            data-move="up"
            :label="i18n.t('nebula.columnchooser.up', { column: column.label })"
            :disabled="index === 0"
            @click="step(column.key, 'up')"
          />
          <NebulaButton
            class="move"
            variant="bordered"
            size="sm"
            icon="arrowdown"
            data-move="down"
            :label="i18n.t('nebula.columnchooser.down', { column: column.label })"
            :disabled="index === columns.length - 1"
            @click="step(column.key, 'down')"
          />
        </span>
      </li>
    </ul>
    <p class="sr-only" role="status">{{ announcement }}</p>
  </div>
</template>

<style scoped>
.n-chooser {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
  padding: var(--sp-4);
  border-radius: var(--r-card);
  background: var(--card);
  box-shadow: var(--card-shadow);
  color: var(--text);
}
.head,
li {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
}
.head {
  flex-wrap: wrap;
  justify-content: space-between;
}
.title {
  font-weight: var(--fw-bold);
}
ul {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
  margin: 0;
  padding: 0;
  list-style: none;
}
li {
  flex-wrap: wrap;
  min-height: var(--h-row);
  padding: 0 var(--sp-2);
  border-radius: var(--r-md);
  transition: background var(--dur);
}
li.over {
  background: var(--primary-tint);
}
li.dragging {
  box-shadow: var(--elev-1), var(--ring-primary);
}
.moves {
  display: flex;
  gap: var(--sp-2);
  margin-left: auto;
}
.name {
  flex: 1 1 6rem;
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: var(--fs-md);
}
.n-chooser :deep(.cb:disabled) {
  opacity: var(--op-disabled);
  cursor: not-allowed;
}
</style>
