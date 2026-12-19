<script setup lang="ts">
import { ref, useId } from 'vue'
import { useI18n } from '../../utils/i18n'
import NebulaButton from '../NebulaButton.vue'

export interface ChartTableRow {
  head: string
  cells: string[]
}

const props = withDefaults(defineProps<{ caption: string; head: string[]; rows: ChartTableRow[]; pickable?: boolean; toggle?: boolean }>(), {
  pickable: false,
  toggle: false,
})
const emit = defineEmits<{ pick: [row: number, column: number] }>()
const i18n = useI18n()
const uid = useId()
const open = ref(false)
</script>

<template>
  <div class="data">
    <NebulaButton v-if="props.toggle" variant="bordered" size="sm" :aria-expanded="open" :aria-controls="`${uid}-table`" @click="open = !open">
      {{ open ? i18n.t('nebula.chart.hideData') : i18n.t('nebula.chart.showData') }}
    </NebulaButton>
    <div :id="`${uid}-table`" :class="open ? 'data-view' : 'sr-only'">
      <table class="chart-table">
        <caption>
          {{ props.caption }}
        </caption>
        <thead>
          <tr>
            <th v-for="(label, column) in props.head" :key="column" scope="col">{{ label }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in props.rows" :key="index">
            <th scope="row">{{ row.head }}</th>
            <td v-for="(cell, column) in row.cells" :key="column" class="n-num">
              <button v-if="props.pickable && cell !== ''" type="button" class="pick" :tabindex="open ? 0 : -1" @click="emit('pick', index, column)">
                {{ cell }}
              </button>
              <template v-else>{{ cell }}</template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.data {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--sp-2);
  min-width: 0;
}
.data-view {
  width: 100%;
  min-width: 0;
  overflow-x: auto;
}
.chart-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--fs-sm);
}
.chart-table caption {
  padding-block: var(--sp-1);
  color: var(--text-2);
  text-align: start;
}
.chart-table th,
.chart-table td {
  padding: var(--sp-2) var(--sp-3);
  border-bottom: 1px solid var(--divider);
  text-align: start;
}
.chart-table td {
  text-align: end;
}
.chart-table tbody th {
  font-weight: var(--fw-strong);
}
.pick {
  min-width: var(--tap);
  min-height: var(--tap);
  padding: 0 var(--sp-2);
  border: 0;
  border-radius: var(--r-sm);
  background: transparent;
  color: var(--link-strong);
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}
.pick:focus-visible {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: 0;
}
</style>
