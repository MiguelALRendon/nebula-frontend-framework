<script setup lang="ts">
import { computed, ref, useId, useModel, useSlots, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaCheckbox from './NebulaCheckbox.vue'
import NebulaIcon from './NebulaIcon.vue'
import NebulaSelect from './NebulaSelect.vue'
import NebulaSkeleton from './NebulaSkeleton.vue'
import { useI18n } from '../utils/i18n'
import { useRegion } from '../utils/region'
import { toggle, toggleAll } from '../utils/choice'
import { cellText, nextSort, rowIds, sortRows, type RowId, type TableColumn, type TableRow, type TableSort } from '../utils/table'
import { BP, useMedia } from '../utils/useMedia'

const props = withDefaults(
  defineProps<{
    columns: TableColumn[]
    rows: Record<string, unknown>[]
    rowKey: string
    ariaLabel: string
    sort?: TableSort | null
    manualSort?: boolean
    selectable?: boolean
    selected?: (string | number)[]
    expandable?: boolean
    expanded?: (string | number)[]
    totals?: Record<string, unknown>
    stickyHeader?: boolean
    maxHeight?: string
    loading?: boolean
    region?: string
    compactSort?: boolean
  }>(),
  { sort: null, selected: () => [], expanded: () => [], maxHeight: '24rem', compactSort: true },
)
const emit = defineEmits<{
  'update:sort': [sort: TableSort | null]
  'update:selected': [ids: (string | number)[]]
  'update:expanded': [ids: (string | number)[]]
  'row-click': [row: Record<string, unknown>]
  'row-contextmenu': [row: Record<string, unknown>, event: MouseEvent]
}>()

const SKELETON_ROWS = 3
const ROW_CONTROLS = 'a, button, input, select, textarea, label, [data-row-control]'
const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const

const i18n = useI18n()
const slots = useSlots()
const uid = useId()
const mobile = useMedia(BP.mobile)
const sort = useModel(props, 'sort')
const selected = useModel(props, 'selected')
const expanded = useModel(props, 'expanded')

const ids = computed(() => rowIds(props.rows, props.rowKey))
const entries = computed(() => {
  const source = props.rows.map((row, index) => ({ row, id: ids.value[index] }))
  const ordered = props.manualSort ? source : sortRows(source, sort.value, useRegion(props.region).locale, (item) => item.row)
  return ordered.map(({ row, id }, index) => ({
    row,
    id,
    panel: `${uid}-panel-${index}`,
    name: props.columns[0] ? cellText(props.columns[0], row[props.columns[0].key], row, props.region) : String(id),
  }))
})
const positional = computed(() => props.rows.some((row, index) => row[props.rowKey] !== ids.value[index]))
watch(
  positional,
  (broken) => {
    if (broken) console.warn(`NebulaTable: la clave «${props.rowKey}» falta o se repite; esas filas usan un identificador por posición.`)
  },
  { immediate: true },
)

const head = ref<HTMLElement | null>(null)
const headHeight = ref(0)
watch(
  head,
  (element, _, onCleanup) => {
    if (!element) return
    const observer = new ResizeObserver(() => (headHeight.value = element.offsetHeight))
    observer.observe(element)
    onCleanup(() => observer.disconnect())
  },
  { flush: 'post' },
)
function uncoverFromHeader(target: HTMLElement, scroller: HTMLElement) {
  if (!head.value) return
  const hidden = head.value.getBoundingClientRect().bottom - target.getBoundingClientRect().top
  if (hidden > 0) scroller.scrollTop -= hidden
}
function clearStickyHeader(event: FocusEvent) {
  const target = event.target
  const scroller = event.currentTarget
  if (!head.value || !(target instanceof HTMLElement) || !(scroller instanceof HTMLElement)) return
  if (target === scroller || head.value.contains(target)) return
  uncoverFromHeader(target, scroller)
  requestAnimationFrame(() => uncoverFromHeader(target, scroller))
}
const visibleIds = computed(() => entries.value.map((entry) => entry.id))
const chosen = computed(() => new Set(selected.value))
const open = computed(() => new Set(expanded.value))
const selectedVisible = computed(() => visibleIds.value.filter((id) => chosen.value.has(id)).length)
const allSelected = computed(() => visibleIds.value.length > 0 && selectedVisible.value === visibleIds.value.length)
const someSelected = computed(() => selectedVisible.value > 0 && !allSelected.value)
const nothingToSelect = computed(() => props.loading || props.rows.length === 0)

const hasActions = computed(() => !!slots['row-actions'])
const span = computed(() => props.columns.length + Number(!!props.selectable) + Number(!!props.expandable) + Number(hasActions.value))
const hasTotal = (column: TableColumn) => props.totals?.[column.key] !== undefined
const totaled = computed(() => props.columns.filter(hasTotal))
const showTotals = computed(() => !props.loading && totaled.value.length > 0)
const totalText = (column: TableColumn) => (hasTotal(column) ? cellText(column, props.totals![column.key], undefined, props.region) : '')

const sortable = computed(() => props.columns.filter((column) => column.sortable))
const sorter = computed(() => props.compactSort && sortable.value.length > 0)
const sortOptions = computed(() => sortable.value.map((column) => ({ value: column.key, label: column.label })))
const filterable = computed(() => props.columns.filter((column) => slots[`header-${column.key}`]))

const alignment = (column: TableColumn) => (column.numeric ? 'n-num' : `a-${column.align ?? 'start'}`)
const sortedDir = (column: TableColumn) => (sort.value && sort.value.key === column.key ? sort.value.dir : undefined)
const ariaSort = (column: TableColumn) => {
  const dir = sortedDir(column)
  return dir && ARIA_SORT[dir]
}
const sortIcon = (column: TableColumn) => {
  const dir = sortedDir(column)
  if (!dir) return 'sort'
  return dir === 'asc' ? 'up' : 'arrowdown'
}

function toggleSort(key: string) {
  sort.value = nextSort(sort.value, key)
}
function chooseSort(key: string) {
  sort.value = { key, dir: sort.value?.dir ?? 'asc' }
}
function flipSort() {
  if (sort.value) toggleSort(sort.value.key)
}
function toggleRow(id: RowId) {
  selected.value = toggle(selected.value, id)
}
function toggleEvery() {
  selected.value = toggleAll(selected.value, { enabled: visibleIds.value }, !allSelected.value)
}
function toggleExpanded(id: RowId) {
  expanded.value = toggle(expanded.value, id)
}
function inDetail(event: Event) {
  const detail = (event.target as Element).closest('[data-row-detail]')
  return !!detail && (event.currentTarget as Element).contains(detail)
}
function activate(row: TableRow, event: Event) {
  const control = (event.target as Element).closest(ROW_CONTROLS)
  if (!control && !inDetail(event)) emit('row-click', row)
}
function openContextMenu(row: TableRow, event: MouseEvent) {
  if (!inDetail(event)) emit('row-contextmenu', row, event)
}
</script>

<template>
  <div class="n-table">
    <div v-if="mobile" class="compact">
      <div v-if="selectable || sorter || filterable.length" class="tools">
        <div v-if="selectable" class="tool">
          <NebulaCheckbox
            :model-value="allSelected"
            :indeterminate="someSelected"
            :label="i18n.t('nebula.table.selectAll')"
            :disabled="nothingToSelect"
            @update:model-value="toggleEvery"
          />
          <span aria-hidden="true">{{ i18n.t('nebula.table.selectAll') }}</span>
        </div>
        <div v-if="sorter" class="tool sorter">
          <NebulaSelect :model-value="sort?.key" :options="sortOptions" :label="i18n.t('nebula.table.sortBy')" @update:model-value="chooseSort" />
          <NebulaButton
            class="direction"
            variant="bordered"
            size="sm"
            :icon="sort?.dir === 'desc' ? 'arrowdown' : 'up'"
            :label="i18n.t(sort?.dir === 'desc' ? 'nebula.table.descending' : 'nebula.table.ascending')"
            :disabled="!sort"
            @click="flipSort"
          />
        </div>
        <div v-for="column in filterable" :key="column.key" class="tool">
          <span>{{ column.label }}</span>
          <slot :name="`header-${column.key}`" :column="column" />
        </div>
      </div>

      <ul v-if="loading || entries.length" class="cards" :aria-label="ariaLabel" :aria-busy="loading || undefined">
        <template v-if="loading">
          <li v-for="index in SKELETON_ROWS" :key="index" class="card">
            <NebulaSkeleton v-for="column in columns" :key="column.key" />
          </li>
        </template>
        <template v-else>
          <li
            v-for="entry in entries"
            :key="entry.id"
            class="card row"
            :class="{ selected: selectable && chosen.has(entry.id) }"
            tabindex="0"
            @click="activate(entry.row, $event)"
            @keydown.enter.self="emit('row-click', entry.row)"
            @contextmenu="openContextMenu(entry.row, $event)"
          >
            <div v-if="selectable || expandable || hasActions" class="card-head">
              <NebulaCheckbox
                v-if="selectable"
                :model-value="chosen.has(entry.id)"
                :label="i18n.t('nebula.table.selectRow', { row: entry.name })"
                @update:model-value="toggleRow(entry.id)"
              />
              <NebulaButton
                v-if="expandable"
                class="expander"
                variant="bordered"
                size="sm"
                :icon="open.has(entry.id) ? 'down' : 'right'"
                :label="i18n.t('nebula.table.expandRow', { row: entry.name })"
                :aria-expanded="open.has(entry.id)"
                :aria-controls="open.has(entry.id) ? entry.panel : undefined"
                @click="toggleExpanded(entry.id)"
              />
              <div v-if="hasActions" class="actions slot-buttons" data-row-control>
                <slot name="row-actions" :row="entry.row" />
              </div>
            </div>
            <dl>
              <div v-for="column in columns" :key="column.key" class="pair">
                <dt>{{ column.label }}</dt>
                <dd :class="alignment(column)">
                  <slot :name="`cell-${column.key}`" :row="entry.row" :value="entry.row[column.key]">
                    {{ cellText(column, entry.row[column.key], entry.row, region) }}
                  </slot>
                </dd>
              </div>
            </dl>
            <div v-if="expandable && open.has(entry.id)" :id="entry.panel" class="detail" data-row-detail>
              <slot name="expanded" :row="entry.row" />
            </div>
          </li>
        </template>
      </ul>
      <div v-else class="empty">
        <slot name="empty">
          <NebulaIcon name="inbox" :size="28" />
          <span>{{ i18n.t('nebula.table.empty') }}</span>
        </slot>
      </div>

      <div v-if="showTotals" class="card totals">
        <strong>{{ i18n.t('nebula.table.total') }}</strong>
        <dl>
          <div v-for="column in totaled" :key="column.key" class="pair">
            <dt>{{ column.label }}</dt>
            <dd :class="alignment(column)">{{ totalText(column) }}</dd>
          </div>
        </dl>
      </div>
    </div>

    <div v-else class="panel">
      <div
        class="scroll"
        :class="{ fixed: stickyHeader }"
        :style="stickyHeader ? { maxHeight, '--n-head-h': `${headHeight}px` } : undefined"
        :tabindex="stickyHeader ? 0 : undefined"
        :role="stickyHeader ? 'region' : undefined"
        :aria-label="stickyHeader ? ariaLabel : undefined"
        @focusin="stickyHeader && clearStickyHeader($event)"
      >
        <table :aria-label="ariaLabel" :aria-busy="loading || undefined">
          <thead ref="head">
            <tr>
              <th v-if="selectable" scope="col" class="control-cell">
                <NebulaCheckbox
                  :model-value="allSelected"
                  :indeterminate="someSelected"
                  :label="i18n.t('nebula.table.selectAll')"
                  :disabled="nothingToSelect"
                  @update:model-value="toggleEvery"
                />
              </th>
              <th v-if="expandable" scope="col" class="control-cell">
                <span class="sr-only">{{ i18n.t('nebula.table.expandColumn') }}</span>
              </th>
              <th v-for="column in columns" :key="column.key" scope="col" :class="alignment(column)" :aria-sort="ariaSort(column)">
                <span class="head">
                  <button v-if="column.sortable" type="button" class="sort" :class="{ active: !!sortedDir(column) }" @click="toggleSort(column.key)">
                    {{ column.label }}
                    <NebulaIcon :name="sortIcon(column)" :size="15" />
                  </button>
                  <span v-else>{{ column.label }}</span>
                  <slot :name="`header-${column.key}`" :column="column" />
                </span>
              </th>
              <th v-if="hasActions" scope="col" class="control-cell">
                <span class="sr-only">{{ i18n.t('nebula.table.actions') }}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loading">
              <tr v-for="index in SKELETON_ROWS" :key="index" class="skeleton">
                <td v-for="cell in span" :key="cell"><NebulaSkeleton /></td>
              </tr>
            </template>
            <tr v-else-if="!entries.length">
              <td :colspan="span">
                <div class="empty">
                  <slot name="empty">
                    <NebulaIcon name="inbox" :size="28" />
                    <span>{{ i18n.t('nebula.table.empty') }}</span>
                  </slot>
                </div>
              </td>
            </tr>
            <template v-for="entry in loading ? [] : entries" :key="entry.id">
              <tr
                class="row"
                :class="{ selected: selectable && chosen.has(entry.id) }"
                :aria-selected="selectable ? chosen.has(entry.id) : undefined"
                tabindex="0"
                @click="activate(entry.row, $event)"
                @keydown.enter.self="emit('row-click', entry.row)"
                @contextmenu="openContextMenu(entry.row, $event)"
              >
                <td v-if="selectable" class="control-cell" data-row-control>
                  <NebulaCheckbox
                    :model-value="chosen.has(entry.id)"
                    :label="i18n.t('nebula.table.selectRow', { row: entry.name })"
                    @update:model-value="toggleRow(entry.id)"
                  />
                </td>
                <td v-if="expandable" class="control-cell" data-row-control>
                  <NebulaButton
                    class="expander"
                    variant="bordered"
                    size="sm"
                    :icon="open.has(entry.id) ? 'down' : 'right'"
                    :label="i18n.t('nebula.table.expandRow', { row: entry.name })"
                    :aria-expanded="open.has(entry.id)"
                    :aria-controls="open.has(entry.id) ? entry.panel : undefined"
                    @click="toggleExpanded(entry.id)"
                  />
                </td>
                <td v-for="column in columns" :key="column.key" :class="alignment(column)">
                  <slot :name="`cell-${column.key}`" :row="entry.row" :value="entry.row[column.key]">
                    {{ cellText(column, entry.row[column.key], entry.row, region) }}
                  </slot>
                </td>
                <td v-if="hasActions" class="control-cell" data-row-control>
                  <div class="actions">
                    <slot name="row-actions" :row="entry.row" />
                  </div>
                </td>
              </tr>
              <tr v-if="expandable && open.has(entry.id)" :id="entry.panel" class="detail">
                <td :colspan="span">
                  <slot name="expanded" :row="entry.row" />
                </td>
              </tr>
            </template>
          </tbody>
          <tfoot v-if="showTotals">
            <tr>
              <td v-if="selectable" />
              <td v-if="expandable" />
              <template v-for="(column, index) in columns" :key="column.key">
                <th v-if="index === 0" scope="row" :class="alignment(column)">{{ i18n.t('nebula.table.total') }} {{ totalText(column) }}</th>
                <td v-else :class="alignment(column)">{{ totalText(column) }}</td>
              </template>
              <td v-if="hasActions" />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped src="../styles/slot-buttons.css"></style>

<style scoped>
.n-table {
  min-width: 0;
  color: var(--text);
}
.panel,
.card {
  background: var(--card);
  box-shadow: var(--card-shadow);
  border-radius: var(--r-card);
}
.panel {
  padding: var(--sp-4) var(--sp-3);
}
.scroll {
  overflow: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--fs-md);
}
th,
td {
  height: var(--h-row);
  padding: var(--sp-1) var(--sp-3);
  vertical-align: middle;
  text-align: left;
}
th {
  color: var(--text-2);
  font-size: var(--fs-sm);
  font-weight: var(--fw-strong);
  white-space: nowrap;
}
.fixed {
  scroll-padding-top: var(--n-head-h);
}
.fixed thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: var(--card);
}
th.n-num,
td.n-num {
  text-align: right;
}
.a-center {
  text-align: center;
}
.a-end {
  text-align: right;
}
.control-cell {
  width: 1%;
}
.head,
.actions,
.tool {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
}
.n-num .head {
  justify-content: flex-end;
}
.sort {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  min-width: var(--tap);
  min-height: var(--h-control-sm);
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
tbody tr:not(.detail) td {
  border-top: 1px solid var(--divider);
}
tfoot th,
tfoot td {
  border-top: 1px solid var(--divider);
  color: var(--text);
  font-size: var(--fs-md);
  font-weight: var(--fw-bold);
}
.row {
  cursor: pointer;
  transition: background var(--dur);
}
.row:hover {
  background: var(--row-hover);
}
.row.selected {
  background: var(--primary-tint);
}
.row:focus-visible {
  outline-offset: calc(var(--focus-w) * -1);
}
.n-table :deep(.cb:disabled) {
  opacity: var(--op-disabled);
  cursor: not-allowed;
}
.detail td {
  padding: var(--sp-3) var(--sp-4);
}
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-2);
  padding: var(--sp-6);
  color: var(--text-2);
}
.compact,
.cards {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
}
.tools {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--sp-3);
}
.tool {
  min-height: var(--h-control);
}
.sorter {
  align-items: flex-end;
  flex: 1;
}
.sorter > :first-child {
  flex: 1;
  min-width: 0;
}
.card {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  padding: var(--sp-4) var(--sp-5);
}
.card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2);
}
.card-head .actions {
  margin-left: auto;
}
dl {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  margin: 0;
}
.pair {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--sp-3);
}
dt {
  color: var(--text-2);
  font-size: var(--fs-sm);
}
dd {
  margin: 0 0 0 auto;
  min-width: 0;
  overflow-wrap: anywhere;
}
</style>
