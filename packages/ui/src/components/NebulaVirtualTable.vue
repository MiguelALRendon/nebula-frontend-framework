<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useModel, watch } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'
import { useRegion } from '../utils/region'
import { cellText, nextSort, rowIds, sortRows, type TableColumn, type TableRow, type TableSort } from '../utils/table'
import { gridMove, posOf, type GridPos } from '../utils/gridNav'
import { revealRow, windowRange } from '../utils/virtualWindow'

const props = withDefaults(
  defineProps<{
    columns: TableColumn[]
    rows: Record<string, unknown>[]
    rowKey: string
    ariaLabel: string
    height?: number
    overscan?: number
    rowHeight?: number
    sort?: TableSort | null
    manualSort?: boolean
    region?: string
  }>(),
  { height: 400, overscan: 5, sort: null },
)
const emit = defineEmits<{
  'update:sort': [sort: TableSort | null]
  'row-click': [row: Record<string, unknown>]
}>()

defineSlots<{
  empty?: () => unknown
  [cell: `cell-${string}`]: (scope: { row: Record<string, unknown>; value: unknown }) => unknown
}>()

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const
const CONTROLS = 'a, button, input, select, textarea, label, [data-row-control]'

const i18n = useI18n()
const sort = useModel(props, 'sort')
const root = ref<HTMLElement | null>(null)
const scroller = ref<HTMLElement | null>(null)
const probe = ref<HTMLElement | null>(null)
const scrollTop = ref(0)
const measured = ref(0)
const position = ref<GridPos>({ row: 0, col: 0 })

const fixed = computed(() => (props.rowHeight !== undefined && props.rowHeight > 0 ? props.rowHeight : 0))
const rowPx = computed(() => fixed.value || measured.value)
const source = computed(() => (Array.isArray(props.rows) ? props.rows.filter((row) => row && typeof row === 'object') : []))
const ids = computed(() => rowIds(source.value, props.rowKey))
const entries = computed(() => {
  const items = source.value.map((row, index) => ({ row, id: ids.value[index] }))
  return props.manualSort ? items : sortRows(items, sort.value, useRegion(props.region).locale, (item) => item.row)
})
const count = computed(() => entries.value.length)
const range = computed(() =>
  windowRange({ scrollTop: scrollTop.value, rowHeight: rowPx.value, height: props.height, overscan: props.overscan, count: count.value }),
)
const shown = computed(() => entries.value.slice(range.value.start, range.value.end).map((entry, offset) => ({ ...entry, index: range.value.start + offset })))
const maxCol = computed(() => Math.max(0, props.columns.length - 1))
const current = computed<GridPos>(() => ({
  row: Math.min(position.value.row, count.value),
  col: Math.min(position.value.col, maxCol.value),
}))
const outside = computed(() => current.value.row > 0 && (current.value.row - 1 < range.value.start || current.value.row - 1 >= range.value.end))
const rootStyle = computed(() => ({
  '--vt-count': Math.max(1, props.columns.length),
  ...(fixed.value ? { '--vt-row-h': `${fixed.value}px` } : {}),
}))
const bodyStyle = computed(() => ({
  paddingTop: `${range.value.start * rowPx.value}px`,
  paddingBottom: `${(count.value - range.value.end) * rowPx.value}px`,
}))

const positional = computed(() => source.value.some((row, index) => row[props.rowKey] !== ids.value[index]))
watch(
  positional,
  (broken) => {
    if (broken) console.warn(`NebulaVirtualTable: la clave «${props.rowKey}» falta o se repite; esas filas usan un identificador por posición.`)
  },
  { immediate: true },
)

let observer: ResizeObserver | undefined
watch(
  probe,
  (element) => {
    observer?.disconnect()
    if (!element) return
    measured.value = element.offsetHeight
    observer = new ResizeObserver(() => (measured.value = element.offsetHeight))
    observer.observe(element)
  },
  { flush: 'post' },
)
onBeforeUnmount(() => observer?.disconnect())

const alignment = (column: TableColumn) => (column.numeric ? 'n-num' : `a-${column.align ?? 'start'}`)
const ariaSort = (column: TableColumn) => {
  const active = sort.value
  return active && active.key === column.key ? ARIA_SORT[active.dir] : undefined
}
const sortIcon = (column: TableColumn) => {
  const active = sort.value
  if (!active || active.key !== column.key) return 'sort'
  return active.dir === 'asc' ? 'up' : 'arrowdown'
}
const cellId = (row: number, col: number) => `${row}-${col}`
const tabStop = (row: number, col: number) => (current.value.row === row && current.value.col === col && !outside.value ? 0 : -1)

function toggleSort(key: string) {
  sort.value = nextSort(sort.value, key)
}

function viewport(): number {
  return (scroller.value?.clientHeight || props.height) - rowPx.value
}

function scrollTo(value: number) {
  scrollTop.value = Math.max(0, value)
  if (scroller.value) scroller.value.scrollTop = scrollTop.value
}

async function focusCell(pos: GridPos) {
  position.value = pos
  if (pos.row > 0) scrollTo(revealRow(pos.row - 1, scrollTop.value, rowPx.value, viewport()))
  await nextTick()
  root.value?.querySelector<HTMLElement>(`[data-cell="${cellId(pos.row, pos.col)}"]`)?.focus()
}

async function keepFocus() {
  const had = !!root.value?.contains(document.activeElement)
  await nextTick()
  if (had && !root.value?.contains(document.activeElement)) await focusCell(current.value)
}

watch(count, keepFocus)

async function onScroll() {
  const element = scroller.value
  if (!element) return
  const focused = !!element.contains(document.activeElement)
  scrollTop.value = element.scrollTop
  await nextTick()
  if (focused && outside.value && !element.contains(document.activeElement)) element.focus({ preventScroll: true })
}

function onFocusin(event: FocusEvent) {
  const cell = (event.target as HTMLElement).closest<HTMLElement>('[data-cell]')
  const pos = cell && posOf(cell)
  if (pos) position.value = pos
}

function onKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement
  if (target !== scroller.value && !target.hasAttribute('data-cell')) return
  const origin = posOf(target) ?? current.value
  const next = gridMove(origin, event.key, event.ctrlKey || event.metaKey, {
    minRow: 0,
    maxRow: count.value,
    maxCol: maxCol.value,
    page: Math.floor(viewport() / (rowPx.value || 1)),
  })
  if (next) {
    event.preventDefault()
    void focusCell(next)
    return
  }
  if (event.key === 'Enter' && origin.row > 0 && target.getAttribute('role') === 'gridcell') emit('row-click', entries.value[origin.row - 1].row)
}

function onRowClick(row: TableRow, event: MouseEvent) {
  if (!(event.target as Element).closest(CONTROLS)) emit('row-click', row)
}
</script>

<template>
  <div ref="root" class="n-vt" :style="rootStyle" @focusin="onFocusin" @keydown="onKeydown">
    <span ref="probe" class="probe" aria-hidden="true" />
    <div
      ref="scroller"
      class="scroller"
      role="grid"
      :aria-label="ariaLabel"
      :aria-rowcount="count + 1"
      :aria-colcount="columns.length"
      :tabindex="outside ? 0 : -1"
      :style="{ maxHeight: `${height}px` }"
      @scroll.passive="onScroll"
    >
      <div class="row head" role="row" aria-rowindex="1">
        <div v-for="(column, c) in columns" :key="column.key" role="columnheader" class="cell" :class="alignment(column)" :aria-sort="ariaSort(column)">
          <button
            v-if="column.sortable"
            type="button"
            class="sort"
            :class="{ active: !!ariaSort(column) }"
            :data-cell="cellId(0, c)"
            :tabindex="tabStop(0, c)"
            @click="toggleSort(column.key)"
          >
            <span class="label">{{ column.label }}</span>
            <NebulaIcon :name="sortIcon(column)" :size="15" />
          </button>
          <span v-else class="label plain" :data-cell="cellId(0, c)" :tabindex="tabStop(0, c)">{{ column.label }}</span>
        </div>
      </div>
      <div class="body" role="rowgroup" :style="bodyStyle">
        <div v-for="entry in shown" :key="entry.id" class="row item" role="row" :aria-rowindex="entry.index + 2" @click="onRowClick(entry.row, $event)">
          <div
            v-for="(column, c) in columns"
            :key="column.key"
            role="gridcell"
            class="cell"
            :class="alignment(column)"
            :data-cell="cellId(entry.index + 1, c)"
            :tabindex="tabStop(entry.index + 1, c)"
          >
            <slot :name="`cell-${column.key}`" :row="entry.row" :value="entry.row[column.key]">
              {{ cellText(column, entry.row[column.key], entry.row, region) }}
            </slot>
          </div>
        </div>
      </div>
    </div>
    <div v-if="count === 0" class="empty">
      <slot name="empty">
        <NebulaIcon name="inbox" :size="28" />
        <span>{{ i18n.t('nebula.virtualtable.empty') }}</span>
      </slot>
    </div>
  </div>
</template>

<style scoped>
.n-vt {
  position: relative;
  min-width: 0;
  max-width: 100%;
  color: var(--text);
  background: var(--card);
  box-shadow: var(--card-shadow);
  border-radius: var(--r-card);
  overflow: hidden;
}
.probe {
  position: absolute;
  inset-block-start: 0;
  inset-inline-start: 0;
  width: 0;
  height: var(--vt-row-h, var(--h-row));
  visibility: hidden;
  pointer-events: none;
}
.scroller {
  overflow: auto;
  max-width: 100%;
  font-size: var(--fs-md);
}
.row {
  display: grid;
  grid-template-columns: repeat(var(--vt-count), minmax(var(--table-col-min), 1fr));
  min-width: calc(var(--vt-count) * var(--table-col-min));
  height: var(--vt-row-h, var(--h-row));
  box-sizing: border-box;
  align-items: center;
}
.head {
  position: sticky;
  top: 0;
  z-index: 1;
  background: var(--card);
  color: var(--text-2);
  font-size: var(--fs-sm);
  font-weight: var(--fw-strong);
}
.body {
  min-width: calc(var(--vt-count) * var(--table-col-min));
}
.item {
  border-top: 1px solid var(--divider);
}
.item:hover {
  background: var(--row-hover);
}
.cell {
  min-width: 0;
  padding: 0 var(--sp-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cell:focus-visible,
.plain:focus-visible,
.sort:focus-visible {
  outline-offset: calc(var(--focus-w) * -1);
}
.n-num {
  text-align: right;
}
.a-center {
  text-align: center;
}
.a-end {
  text-align: right;
}
.sort {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  max-width: 100%;
  min-width: var(--tap);
  min-height: var(--tap);
  padding: 0 var(--sp-2);
  border-radius: var(--r-pill);
  font-weight: var(--fw-strong);
  transition: background var(--dur);
}
.sort:hover {
  background: var(--primary-tint);
  color: var(--text);
}
.sort.active {
  color: var(--text);
}
.label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-2);
  padding: var(--sp-6);
  color: var(--text-2);
}
</style>
