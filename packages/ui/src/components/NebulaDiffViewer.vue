<script lang="ts">
export interface DiffField {
  key: string
  label: string
  before?: unknown
  after?: unknown
  kind?: 'text' | 'number' | 'date'
}
export type DiffChange = 'added' | 'removed' | 'modified' | 'unchanged'
</script>

<script setup lang="ts">
import { computed } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import NebulaTag from './NebulaTag.vue'
import { useI18n } from '../utils/i18n'
import { formatDate, formatNumber } from '../utils/region'
import { toDate } from '../utils/stamp'
import type { IconName } from '../icons'
import type { NebulaTone } from '../utils/tones'

const props = defineProps<{ fields: DiffField[]; onlyChanges?: boolean; region?: string }>()

const i18n = useI18n()

const DATE: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit' }

const LOOK: Record<Exclude<DiffChange, 'unchanged'>, { tone: NebulaTone; icon: IconName }> = {
  added: { tone: 'success', icon: 'plus' },
  removed: { tone: 'error', icon: 'minus' },
  modified: { tone: 'warning', icon: 'edit' },
}

const isBlank = (value: unknown): boolean => value === undefined || value === null || value === ''

function serialize(value: unknown): string {
  try {
    return JSON.stringify(value) ?? String(value)
  } catch {
    return String(value)
  }
}

function same(a: unknown, b: unknown): boolean {
  if (a instanceof Date || b instanceof Date) return a instanceof Date && b instanceof Date && Object.is(a.getTime(), b.getTime())
  if (typeof a === 'object' && typeof b === 'object') return serialize(a) === serialize(b)
  return Object.is(a, b)
}

function compare(before: unknown, after: unknown): DiffChange {
  const emptyBefore = isBlank(before)
  const emptyAfter = isBlank(after)
  if (emptyBefore && emptyAfter) return 'unchanged'
  if (emptyBefore) return 'added'
  if (emptyAfter) return 'removed'
  return same(before, after) ? 'unchanged' : 'modified'
}

function display(value: unknown, kind: DiffField['kind']): { text: string; numeric: boolean } {
  if (isBlank(value)) return { text: i18n.t('nebula.diff.blank'), numeric: false }
  if (kind === 'number' && typeof value === 'number' && Number.isFinite(value)) {
    return { text: formatNumber(value, undefined, { region: props.region }), numeric: true }
  }
  const date = value instanceof Date || kind === 'date' ? toDate(value) : null
  if (date) return { text: formatDate(date, DATE, { region: props.region }), numeric: false }
  return { text: typeof value === 'object' && !(value instanceof Date) ? serialize(value) : String(value), numeric: false }
}

const rows = computed(() =>
  (Array.isArray(props.fields) ? props.fields : [])
    .filter((field) => typeof field === 'object' && field !== null)
    .map((field, index) => {
      const change = compare(field.before, field.after)
      return {
        index,
        label: typeof field.label === 'string' && field.label.trim() !== '' ? field.label : String(field.key ?? ''),
        change,
        blankBefore: isBlank(field.before),
        blankAfter: isBlank(field.after),
        before: display(field.before, field.kind),
        after: display(field.after, field.kind),
      }
    })
    .filter((row) => !props.onlyChanges || row.change !== 'unchanged'),
)
</script>

<template>
  <div class="host">
    <table v-if="rows.length" class="diff" role="table" :aria-label="i18n.t('nebula.diff.label')">
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader" scope="col">{{ i18n.t('nebula.diff.field') }}</th>
          <th role="columnheader" scope="col">{{ i18n.t('nebula.diff.before') }}</th>
          <th role="columnheader" scope="col">{{ i18n.t('nebula.diff.after') }}</th>
          <th role="columnheader" scope="col">{{ i18n.t('nebula.diff.change') }}</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <tr v-for="row in rows" :key="row.index" role="row" :data-change="row.change">
          <th role="rowheader" scope="row" class="name">{{ row.label }}</th>
          <td role="cell" class="value">
            <span class="cell-label" aria-hidden="true">{{ i18n.t('nebula.diff.before') }}</span>
            <del v-if="row.change === 'modified' || row.change === 'removed'" class="old" :class="{ 'n-num': row.before.numeric }">{{ row.before.text }}</del>
            <span v-else class="same" :class="{ blank: row.blankBefore, 'n-num': row.before.numeric }">{{ row.before.text }}</span>
          </td>
          <td role="cell" class="value">
            <span class="cell-label" aria-hidden="true">{{ i18n.t('nebula.diff.after') }}</span>
            <ins v-if="row.change === 'modified' || row.change === 'added'" class="new" :class="{ 'n-num': row.after.numeric }">{{ row.after.text }}</ins>
            <span v-else class="same" :class="{ blank: row.blankAfter, 'n-num': row.after.numeric }">{{ row.after.text }}</span>
          </td>
          <td role="cell" class="change">
            <span class="cell-label" aria-hidden="true">{{ i18n.t('nebula.diff.change') }}</span>
            <NebulaTag v-if="row.change !== 'unchanged'" :tone="LOOK[row.change].tone" :icon="LOOK[row.change].icon">{{
              i18n.t(`nebula.diff.${row.change}`)
            }}</NebulaTag>
            <span v-else class="none"
              ><NebulaIcon name="equal" class="none-ic" /><span>{{ i18n.t('nebula.diff.unchanged') }}</span></span
            >
          </td>
        </tr>
      </tbody>
    </table>
    <p v-else class="empty">{{ i18n.t('nebula.diff.empty') }}</p>
  </div>
</template>

<style scoped>
.host {
  container-type: inline-size;
  min-width: 0;
  color: var(--text);
}
.diff {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
}
th,
td {
  min-height: var(--h-row);
  padding: var(--sp-2) var(--sp-3);
  border-block-end: 1px solid var(--divider);
  text-align: start;
  vertical-align: top;
  overflow-wrap: anywhere;
}
thead th {
  color: var(--text-2);
  font-size: var(--fs-xs);
  font-weight: var(--fw-bold);
}
.name {
  font-weight: var(--fw-bold);
}
.cell-label {
  display: none;
}
.old {
  color: var(--text-2);
  text-decoration: line-through;
}
.new {
  font-weight: var(--fw-bold);
  text-decoration: none;
}
.blank {
  color: var(--text-2);
  font-style: italic;
}
.none {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  color: var(--text-2);
}
.none-ic {
  flex: none;
}
.empty {
  margin: 0;
  color: var(--text-2);
}
.n-num {
  display: inline-block;
  width: 100%;
}
@container (max-width: 480px) {
  .diff,
  tbody,
  tr {
    display: block;
  }
  thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
  tr {
    padding-block: var(--sp-2);
    border-block-end: 1px solid var(--divider);
  }
  th,
  td {
    display: block;
    padding: var(--sp-1) var(--sp-2);
    border-block-end: 0;
  }
  .cell-label {
    display: block;
    color: var(--text-2);
    font-size: var(--fs-xs);
  }
}
</style>
