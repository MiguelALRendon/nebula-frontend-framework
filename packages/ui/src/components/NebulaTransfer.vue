<script lang="ts">
export interface TransferItem {
  id: string
  label: string
  disabled?: boolean
}
</script>

<script setup lang="ts">
import { computed, nextTick, ref, useId, useModel, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import DragGrip from './internal/DragGrip.vue'
import NebulaList from './NebulaList.vue'
import { useI18n } from '../utils/i18n'
import { moveItem, repeatedIds, useDuplicateWarning } from '../utils/list'
import { moveAndRefocus, type MoveWay } from '../utils/moveAndRefocus'
import { formatNumber } from '../utils/region'
import { BP, useMedia } from '../utils/useMedia'
import { useReorderDrag } from '../utils/useReorderDrag'

type Side = 'available' | 'assigned'

const SIDES: readonly Side[] = ['available', 'assigned']

const props = defineProps<{ items: TransferItem[]; modelValue: string[]; titles?: [string, string] }>()
defineEmits<{ 'update:modelValue': [ids: string[]] }>()

const i18n = useI18n()
const uid = useId()
const model = useModel(props, 'modelValue')
const mobile = useMedia(BP.mobile)
const picked = ref<Record<Side, string[]>>({ available: [], assigned: [] })
const announcement = ref({ text: '', turn: 0 })
const lists: Record<Side, InstanceType<typeof NebulaList> | null> = { available: null, assigned: null }

const byId = computed(() => new Map([...props.items].reverse().map((item) => [item.id, item])))
const unique = computed(() => [...new Set(props.items.map((item) => item.id))].map((id) => byId.value.get(id)!))
useDuplicateWarning('NebulaTransfer', () => [...repeatedIds(props.items.map((item) => item.id)), ...repeatedIds(model.value)])
const assignedRows = () => lists.assigned!.rows()

function announce(text: string): void {
  announcement.value = { text, turn: announcement.value.turn + 1 }
}
const { dragging, over, start, cancel } = useReorderDrag(assignedRows, drop)

const sides = computed<Record<Side, TransferItem[]>>(() => ({
  available: unique.value.filter((item) => !model.value.includes(item.id)),
  assigned: [...new Set(model.value)].flatMap((id) => byId.value.get(id) ?? []),
}))
const assignedIds = () => sides.value.assigned.map((item) => item.id)

const painted = computed<Record<Side, TransferItem[]>>(() => {
  const { available, assigned } = sides.value
  if (dragging.value === null || over.value === null) return { available, assigned }
  const from = assigned.findIndex((item) => item.id === dragging.value)
  return { available, assigned: moveItem(assigned, from, over.value) }
})

const titleOf = (side: Side): string => props.titles?.[SIDES.indexOf(side)] ?? i18n.t(`nebula.transfer.${side}`)
const rowsOf = (side: Side) => painted.value[side].map((item) => ({ id: item.id, title: item.label, disabled: item.disabled }))
const movable = (side: Side, ids: string[]) => sides.value[side].filter((item) => !item.disabled && ids.includes(item.id)).map((item) => item.id)
const allOf = (side: Side) =>
  movable(
    side,
    sides.value[side].map((item) => item.id),
  )

const single = computed(() => {
  const ids = movable('assigned', picked.value.assigned)
  return ids.length === 1 ? assignedIds().indexOf(ids[0]) : -1
})

async function move(side: Side, ids: string[], event?: Event): Promise<void> {
  const moving = movable(side, ids)
  if (!moving.length) return
  const target: Side = side === 'available' ? 'assigned' : 'available'
  const button = event?.currentTarget as HTMLButtonElement | undefined
  model.value = side === 'available' ? [...model.value, ...moving] : model.value.filter((id) => !moving.includes(id))
  picked.value = { ...picked.value, [side]: picked.value[side].filter((id) => !moving.includes(id)) }
  const key = moving.length === 1 ? 'nebula.transfer.movedOne' : 'nebula.transfer.movedMany'
  announce(i18n.t(key, { n: formatNumber(moving.length), list: titleOf(target) }))
  await nextTick()
  if (!button || button.disabled) lists[target]?.focus()
}

function reorder(from: number, to: number): boolean {
  const ids = assignedIds()
  const next = moveItem(ids, from, to)
  if (next === ids) return false
  let index = 0
  model.value = [...new Set(model.value)].map((id) => (byId.value.has(id) ? next[index++] : id))
  announce(i18n.t('nebula.transfer.position', { n: formatNumber(next.indexOf(ids[from]) + 1), total: formatNumber(next.length) }))
  return true
}

function drop(id: string, index: number): void {
  reorder(assignedIds().indexOf(id), index)
}

function step(way: MoveWay, event: Event) {
  const parent = (event.currentTarget as HTMLButtonElement).parentElement!
  const delta = way === 'up' ? -1 : 1
  return moveAndRefocus(
    () => reorder(single.value, single.value + delta),
    way,
    (target) => parent.querySelector<HTMLButtonElement>(`.${target}`),
  )
}

watch(() => props.modelValue, cancel)
</script>

<template>
  <div class="n-transfer" :class="{ stacked: mobile }">
    <template v-for="side in SIDES" :key="side">
      <div v-if="side === 'assigned'" class="moves">
        <NebulaButton
          class="move-right"
          variant="bordered"
          size="sm"
          icon="right"
          :label="i18n.t('nebula.transfer.move', { list: titleOf('assigned') })"
          :disabled="!movable('available', picked.available).length"
          @click="move('available', picked.available, $event)"
        />
        <NebulaButton
          class="move-all-right"
          variant="bordered"
          size="sm"
          icon="rightall"
          :label="i18n.t('nebula.transfer.moveAll', { list: titleOf('assigned') })"
          :disabled="!allOf('available').length"
          @click="move('available', allOf('available'), $event)"
        />
        <NebulaButton
          class="move-left"
          variant="bordered"
          size="sm"
          icon="left"
          :label="i18n.t('nebula.transfer.move', { list: titleOf('available') })"
          :disabled="!movable('assigned', picked.assigned).length"
          @click="move('assigned', picked.assigned, $event)"
        />
        <NebulaButton
          class="move-all-left"
          variant="bordered"
          size="sm"
          icon="leftall"
          :label="i18n.t('nebula.transfer.moveAll', { list: titleOf('available') })"
          :disabled="!allOf('assigned').length"
          @click="move('assigned', allOf('assigned'), $event)"
        />
      </div>
      <div class="side" :class="side">
        <div class="head">
          <span :id="`${uid}-${side}`" class="title">{{ titleOf(side) }}</span>
          <span class="count n-num">{{ i18n.t('nebula.transfer.count', { n: formatNumber(sides[side].length), total: formatNumber(unique.length) }) }}</span>
        </div>
        <NebulaList
          :ref="(list) => (lists[side] = list as InstanceType<typeof NebulaList> | null)"
          v-model="picked[side]"
          selectable="multiple"
          :label="titleOf(side)"
          :items="rowsOf(side)"
          :dragging="side === 'assigned' ? dragging : null"
          @activate="move(side, [$event])"
        >
          <template v-if="side === 'assigned'" #avatar="{ item }">
            <DragGrip v-if="!item.disabled" :dragging="dragging === item.id" @pointerdown="start($event, item.id)" @click.stop @dblclick.stop />
          </template>
        </NebulaList>
        <div v-if="side === 'assigned'" class="order">
          <NebulaButton
            class="up"
            variant="bordered"
            size="sm"
            icon="up"
            :label="i18n.t('nebula.transfer.up')"
            :disabled="single <= 0"
            @click="step('up', $event)"
          />
          <NebulaButton
            class="down"
            variant="bordered"
            size="sm"
            icon="arrowdown"
            :label="i18n.t('nebula.transfer.down')"
            :disabled="single < 0 || single >= sides.assigned.length - 1"
            @click="step('down', $event)"
          />
        </div>
      </div>
    </template>
    <p class="sr-only" aria-live="polite">
      <span :key="announcement.turn">{{ announcement.text }}</span>
    </p>
  </div>
</template>

<style scoped>
.n-transfer {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  gap: var(--sp-3);
  min-width: 0;
  color: var(--text);
}
.n-transfer.stacked {
  grid-template-columns: minmax(0, 1fr);
}
.side {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  min-width: 0;
  padding: var(--sp-3);
  border-radius: var(--r-card);
  background: var(--card);
  box-shadow: var(--card-shadow);
}
.head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--sp-2);
  padding: 0 var(--sp-3);
}
.title {
  min-width: 0;
  overflow-wrap: anywhere;
  font-weight: var(--fw-bold);
}
.count {
  color: var(--text-2);
  font-size: var(--fs-sm);
}
.moves,
.order {
  display: flex;
  justify-content: center;
  gap: var(--sp-2);
}
.moves {
  flex-direction: column;
  align-self: center;
}
.stacked .moves {
  flex-direction: row;
  flex-wrap: wrap;
}
.stacked .moves :deep(.n-icon) {
  rotate: 90deg;
}
.order {
  margin-top: auto;
}
</style>
