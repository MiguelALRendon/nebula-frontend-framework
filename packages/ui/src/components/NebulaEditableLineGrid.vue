<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaField from './NebulaField.vue'
import NebulaSelect from './NebulaSelect.vue'
import NebulaCurrencyInput from './NebulaCurrencyInput.vue'
import NebulaNumberInput from './NebulaNumberInput.vue'
import { useI18n } from '../utils/i18n'
import { formatAmount } from '../utils/amount'
import { gridMove, posOf, type GridPos } from '../utils/gridNav'
import { rowIds } from '../utils/table'
import {
  cellNumber,
  columnTotal,
  finiteNumber,
  isComputed,
  isEditable,
  rowLimit,
  nextFocus,
  replaceCell,
  rowsValid,
  selectText,
  validateCell,
  withoutRow,
  type LineColumn,
  type LineError,
  type LineRow,
} from '../utils/lineGrid'

const props = defineProps<{
  modelValue: LineRow[]
  rowKey: string
  columns: LineColumn[]
  newRow: () => LineRow
  ariaLabel?: string
  region?: string
  maxRows?: number
}>()
const emit = defineEmits<{
  'update:modelValue': [rows: LineRow[]]
  'add-line': [row: LineRow]
  'remove-line': [row: LineRow, index: number]
  'update:valid': [valid: boolean]
  error: [reason: LineGridErrorReason]
}>()

export type LineGridErrorReason = 'too-many-rows'

const EDIT_TARGET = 'input, [aria-haspopup]'

const i18n = useI18n()
const uid = useId()
const root = ref<HTMLElement | null>(null)
const addButton = ref<{ $el: HTMLElement } | null>(null)
const position = ref<GridPos>({ row: 0, col: 0 })
const editing = ref<GridPos | null>(null)
const editorKeys = ref<Record<string, number>>({})
const announcement = ref('')
let saved: unknown

const rows = computed<LineRow[]>(() => (Array.isArray(props.modelValue) ? props.modelValue.map((row) => (row && typeof row === 'object' ? row : {})) : []))
const ids = computed(() => rowIds(rows.value, props.rowKey))
const limit = computed(() => rowLimit(props.maxRows))
const shownRows = computed(() => rows.value.slice(0, limit.value))
const overLimit = computed(() => rows.value.length > limit.value)
const atLimit = computed(() => rows.value.length >= limit.value)
const dataCols = computed(() => props.columns.length)
const totaled = computed(() => props.columns.some((column) => column.total))
const current = computed<GridPos>(() => ({
  row: Math.min(position.value.row, Math.max(0, rows.value.length - 1)),
  col: Math.min(position.value.col, dataCols.value),
}))
const valid = computed(() => rowsValid(props.columns, rows.value))
watch(valid, (value) => emit('update:valid', value), { immediate: true })
watch(
  overLimit,
  (over) => {
    if (over) emit('error', 'too-many-rows')
  },
  { immediate: true },
)
const rootStyle = computed(() => ({ '--lg-count': Math.max(1, dataCols.value) }))
const rowCount = computed(() => rows.value.length + 1 + Number(totaled.value))

const cellKey = (row: number, col: number) => `${ids.value[row]}:${props.columns[col]?.key}`
const cellId = (row: number, col: number) => `${row}-${col}`
const controlId = (row: number, col: number) => `${uid}-${row}-${col}`
const tabStop = (row: number, col: number) => (current.value.row === row && current.value.col === col ? 0 : -1)
const isEditing = (row: number, col: number) => editing.value?.row === row && editing.value.col === col
const editorKey = (row: number, col: number) => editorKeys.value[cellKey(row, col)] ?? 0
const cellName = (column: LineColumn, row: number) => i18n.t('nebula.editablelinegrid.cellName', { column: column.label, row: row + 1 })
const numberFormat = (column: LineColumn) => (column.format === 'money' ? 'money' : 'number')

function show(column: LineColumn, value: number | undefined): string {
  return value === undefined ? '' : formatAmount(value, numberFormat(column) === 'money', props.region)
}

function displayText(column: LineColumn, row: LineRow): string {
  if (isComputed(column) || column.type === 'number') return show(column, cellNumber(column, row))
  if (column.type === 'select') return selectText(column, row[column.key]) || i18n.t('nebula.select.placeholder')
  const value = row[column.key]
  return value === null || value === undefined ? '' : String(value)
}

function errorOf(column: LineColumn, row: LineRow): string {
  const error: LineError | null = validateCell(column, row)
  return error ? i18n.t(`nebula.editablelinegrid.${error}`) : ''
}

function cellLabel(column: LineColumn, row: LineRow, index: number): string {
  const error = errorOf(column, row)
  return [`${cellName(column, index)}: ${displayText(column, row)}`, error].filter(Boolean).join('. ')
}

function totalText(column: LineColumn): string {
  return show(column, columnTotal(column, rows.value))
}

const cellElement = (pos: GridPos) => root.value?.querySelector<HTMLElement>(`[data-cell="${cellId(pos.row, pos.col)}"]`) ?? null

function setValue(row: number, key: string, value: unknown) {
  emit('update:modelValue', replaceCell(rows.value, row, key, value))
}

async function focusCell(pos: GridPos) {
  editing.value = null
  position.value = pos
  await nextTick()
  cellElement(pos)?.focus()
}

async function enterEdit(pos: GridPos) {
  const column = props.columns[pos.col]
  if (!column || !isEditable(column) || !rows.value[pos.row]) return
  saved = rows.value[pos.row][column.key]
  position.value = pos
  editing.value = pos
  await nextTick()
  cellElement(pos)?.querySelector<HTMLElement>(EDIT_TARGET)?.focus()
}

async function cancelEdit(pos: GridPos) {
  const column = props.columns[pos.col]
  const key = cellKey(pos.row, pos.col)
  editorKeys.value = { ...editorKeys.value, [key]: (editorKeys.value[key] ?? 0) + 1 }
  if (column && rows.value[pos.row][column.key] !== saved) setValue(pos.row, column.key, saved)
  editing.value = null
  await nextTick()
  cellElement(pos)?.focus()
}

function advance(pos: GridPos, step: 1 | -1): GridPos | null {
  const last = dataCols.value - 1
  const col = pos.col + step
  if (col >= 0 && col <= last) return { row: pos.row, col }
  const row = pos.row + step
  if (row < 0 || row >= rows.value.length) return null
  return { row, col: step === 1 ? 0 : last }
}

function onKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement
  if (editing.value) {
    onEditKey(event, target, editing.value)
    return
  }
  const pos = posOf(target)
  if (!pos || rows.value.length === 0) return
  const next = gridMove(pos, event.key, event.ctrlKey || event.metaKey, {
    minRow: 0,
    maxRow: rows.value.length - 1,
    maxCol: dataCols.value,
    page: 10,
  })
  if (next) {
    event.preventDefault()
    void focusCell(next)
  } else if ((event.key === 'Enter' || event.key === 'F2') && pos.col < dataCols.value && target.getAttribute('role') === 'gridcell') {
    event.preventDefault()
    void enterEdit(pos)
  }
}

function onEditKey(event: KeyboardEvent, target: HTMLElement, pos: GridPos) {
  if (event.key === 'Escape') {
    event.preventDefault()
    void cancelEdit(pos)
  } else if (event.key === 'Enter' && target.tagName === 'INPUT') {
    event.preventDefault()
    void focusCell({ row: Math.min(pos.row + 1, rows.value.length - 1), col: pos.col })
  } else if (event.key === 'Tab') {
    const next = advance(pos, event.shiftKey ? -1 : 1)
    if (!next) return
    event.preventDefault()
    void focusCell(next)
  }
}

function onFocusin(event: FocusEvent) {
  const cell = (event.target as HTMLElement).closest<HTMLElement>('[data-cell]')
  const pos = cell && posOf(cell)
  if (!pos) return
  position.value = pos
  if (editing.value && (editing.value.row !== pos.row || editing.value.col !== pos.col)) editing.value = null
}

function onFocusout(event: FocusEvent) {
  const next = event.relatedTarget as HTMLElement | null
  if (next && (root.value?.contains(next) || next.closest('[role="listbox"]'))) return
  editing.value = null
}

function onCellClick(pos: GridPos) {
  if (!isEditing(pos.row, pos.col)) void enterEdit(pos)
}

async function addLine() {
  const row = props.newRow()
  emit('add-line', row)
  emit('update:modelValue', [...rows.value, row])
  announcement.value = i18n.t('nebula.editablelinegrid.added', { row: rows.value.length })
  await nextTick()
  void focusCell({ row: rows.value.length - 1, col: 0 })
}

async function removeLine(index: number) {
  const row = rows.value[index]
  const count = rows.value.length
  emit('remove-line', row, index)
  emit('update:modelValue', withoutRow(rows.value, index))
  announcement.value = i18n.t('nebula.editablelinegrid.removed', { row: index + 1 })
  const target = nextFocus(count, index)
  await nextTick()
  if (target < 0) addButton.value?.$el.focus()
  else void focusCell({ row: target, col: dataCols.value })
}
</script>

<template>
  <div ref="root" class="n-lg" :style="rootStyle" @focusin="onFocusin" @focusout="onFocusout" @keydown="onKeydown">
    <div class="scroller" :tabindex="rows.length === 0 ? 0 : undefined">
      <div class="lines" role="grid" :aria-label="ariaLabel || i18n.t('nebula.editablelinegrid.label')" :aria-rowcount="rowCount" :aria-colcount="dataCols + 1">
        <div class="row head" role="row" aria-rowindex="1">
          <div
            v-for="column in columns"
            :key="column.key"
            role="columnheader"
            class="cell"
            :class="{ 'n-num': column.type === 'number' || isComputed(column) }"
          >
            {{ column.label }}
          </div>
          <div role="columnheader" class="cell"
            ><span class="sr-only">{{ i18n.t('nebula.editablelinegrid.actions') }}</span></div
          >
        </div>
        <div class="body" role="rowgroup">
          <div v-for="(row, r) in shownRows" :key="ids[r]" class="row item" role="row" :aria-rowindex="r + 2">
            <div
              v-for="(column, c) in columns"
              :key="column.key"
              role="gridcell"
              class="cell"
              :class="{ computed: !isEditable(column), invalid: !!errorOf(column, row), 'n-num': isComputed(column) }"
              :data-cell="cellId(r, c)"
              :tabindex="tabStop(r, c)"
              :aria-label="isEditing(r, c) ? undefined : cellLabel(column, row, r)"
              :aria-invalid="errorOf(column, row) ? 'true' : undefined"
              :aria-readonly="isEditable(column) ? undefined : 'true'"
              @click="onCellClick({ row: r, col: c })"
            >
              <span v-if="!isEditable(column)" class="value" :class="{ 'n-num': column.type === 'number' || isComputed(column) }">{{
                displayText(column, row)
              }}</span>
              <div v-else class="editor sr-only-label" :inert="isEditing(r, c) ? undefined : true">
                <component
                  :is="column.format === 'money' ? NebulaCurrencyInput : NebulaNumberInput"
                  v-if="column.type === 'number'"
                  :key="editorKey(r, c)"
                  :label="cellName(column, r)"
                  :model-value="finiteNumber(row[column.key]) ?? null"
                  :error="errorOf(column, row) || undefined"
                  :region="region"
                  @update:model-value="setValue(r, column.key, $event)"
                />
                <template v-else-if="column.type === 'select'">
                  <label class="sr-only" :for="controlId(r, c)">{{ cellName(column, r) }}</label>
                  <NebulaSelect
                    :id="controlId(r, c)"
                    :key="editorKey(r, c)"
                    :model-value="typeof row[column.key] === 'string' ? (row[column.key] as string) : undefined"
                    :options="column.options ?? []"
                    :error="errorOf(column, row) || undefined"
                    :invalid="!!errorOf(column, row)"
                    @update:model-value="setValue(r, column.key, $event)"
                  />
                </template>
                <template v-else>
                  <label class="sr-only" :for="controlId(r, c)">{{ cellName(column, r) }}</label>
                  <NebulaField
                    :id="controlId(r, c)"
                    :key="editorKey(r, c)"
                    :model-value="row[column.key] === null || row[column.key] === undefined ? '' : String(row[column.key])"
                    :error="errorOf(column, row) || undefined"
                    :invalid="!!errorOf(column, row)"
                    @update:model-value="setValue(r, column.key, $event)"
                  />
                </template>
              </div>
            </div>
            <div role="gridcell" class="cell actions">
              <NebulaButton
                variant="bordered"
                size="sm"
                icon="trash"
                :label="i18n.t('nebula.editablelinegrid.remove', { row: r + 1 })"
                :data-cell="cellId(r, dataCols)"
                :tabindex="tabStop(r, dataCols)"
                @click="removeLine(r)"
              />
            </div>
          </div>
        </div>
        <div v-if="totaled" class="row foot" role="row" :aria-rowindex="rows.length + 2">
          <div v-for="(column, c) in columns" :key="column.key" role="gridcell" class="cell n-num">
            <template v-if="c === 0">{{ i18n.t('nebula.editablelinegrid.total') }} </template>
            <template v-if="column.total">{{ totalText(column) }}</template>
          </div>
          <div role="gridcell" class="cell" />
        </div>
      </div>
    </div>
    <div v-if="rows.length === 0" class="empty">{{ i18n.t('nebula.editablelinegrid.empty') }}</div>
    <p v-if="atLimit" class="limit" role="status">{{ i18n.t('nebula.editablelinegrid.limit', { max: limit, shown: shownRows.length, total: rows.length }) }}</p>
    <div class="bar">
      <NebulaButton ref="addButton" icon="plus" variant="bordered" :disabled="atLimit" @click="addLine">{{
        i18n.t('nebula.editablelinegrid.add')
      }}</NebulaButton>
    </div>
    <p class="sr-only" role="status" aria-live="polite">{{ announcement }}</p>
  </div>
</template>

<style scoped>
.n-lg {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
  max-width: 100%;
  padding: var(--sp-4) var(--sp-3);
  color: var(--text);
  background: var(--card);
  box-shadow: var(--card-shadow);
  border-radius: var(--r-card);
}
.scroller {
  overflow-x: auto;
  min-width: 0;
}
.row {
  display: grid;
  grid-template-columns: repeat(var(--lg-count), minmax(calc(var(--table-col-min) * 1.5), 1fr)) var(--h-control);
  min-width: calc(var(--lg-count) * var(--table-col-min) * 1.5 + var(--h-control));
  align-items: start;
}
.head {
  color: var(--text-2);
  font-size: var(--fs-sm);
  font-weight: var(--fw-strong);
}
.item {
  border-top: 1px solid var(--divider);
}
.foot {
  border-top: 1px solid var(--divider);
  font-weight: var(--fw-bold);
}
.cell {
  position: relative;
  min-width: 0;
  min-height: var(--h-row);
  padding: var(--sp-1) var(--sp-3);
  overflow-wrap: anywhere;
}
.head .cell,
.foot .cell {
  display: flex;
  align-items: center;
  gap: var(--sp-1);
}
.n-num {
  text-align: right;
}
.head .n-num,
.foot .n-num {
  justify-content: flex-end;
}
.cell:focus-visible,
.actions :deep(.btn:focus-visible) {
  outline-offset: calc(var(--focus-w) * -1);
}
.value {
  display: block;
  padding-block: var(--sp-3);
}
.editor {
  position: relative;
  min-width: 0;
}
.actions {
  display: flex;
  align-items: center;
  justify-content: center;
  padding-inline: 0;
}
.empty {
  padding: var(--sp-4);
  text-align: center;
  color: var(--text-2);
}
.bar {
  display: flex;
  justify-content: flex-start;
}
</style>
