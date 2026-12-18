<script setup lang="ts">
import { computed, useId } from 'vue'
import { useI18n } from '../utils/i18n'
import { isFiniteNumber } from '../utils/chartScale'
import { seriesColor } from '../utils/chartPalette'
import { formatShare as shareOf } from '../utils/chartFormat'
import type { ChartItem } from '../utils/chartTypes'
import { formatNumber } from '../utils/region'
import { useRovingMarks } from '../utils/useRovingMarks'
import ChartDataTable from './internal/ChartDataTable.vue'

const SHAPE_WIDTH = 100
const SHAPE_HEIGHT = 10

const props = defineProps<{ stages: ChartItem[]; ariaLabel: string; region?: string }>()
const emit = defineEmits<{ select: [id: string] }>()
const i18n = useI18n()
const uid = useId()

const values = computed(() => props.stages.map((stage) => (isFiniteNumber(stage.value) ? Math.max(0, stage.value) : 0)))
const largest = computed(() => Math.max(0, ...values.value))
const widthOf = (index: number) => (index < values.value.length && largest.value > 0 ? (values.value[index] / largest.value) * SHAPE_WIDTH : 0)
const format = (value: number) => formatNumber(value, {}, { region: props.region })
const formatShare = (value: number) => shareOf(value, props.region)

const rows = computed(() =>
  props.stages.map((stage, index) => {
    const top = widthOf(index)
    const bottom = index + 1 < values.value.length ? widthOf(index + 1) : top
    const conversion = index > 0 && values.value[index - 1] > 0 ? values.value[index] / values.value[index - 1] : null
    const left = (width: number) => (SHAPE_WIDTH - width) / 2
    return {
      stage,
      value: format(values.value[index]),
      conversion: conversion === null ? '' : formatShare(conversion),
      color: seriesColor(index, stage.color),
      points: `${left(top)},0 ${left(top) + top},0 ${left(bottom) + bottom},${SHAPE_HEIGHT} ${left(bottom)},${SHAPE_HEIGHT}`,
    }
  }),
)
const roving = useRovingMarks(() => props.stages.map((stage) => stage.id))
const table = computed(() => ({
  head: [i18n.t('nebula.chart.stage'), i18n.t('nebula.chart.value'), i18n.t('nebula.chart.conversion')],
  rows: rows.value.map((row) => ({ head: row.stage.label, cells: [row.value, row.conversion] })),
}))
</script>

<template>
  <div class="chart" role="group" :aria-label="ariaLabel" :aria-describedby="`${uid}-hint`">
    <span :id="`${uid}-hint`" class="sr-only">{{ i18n.t('nebula.chart.hint') }}</span>
    <p v-if="rows.length === 0" class="chart-empty">{{ i18n.t('nebula.chart.empty') }}</p>
    <div v-else :ref="(element) => (roving.root.value = element as HTMLElement | null)" class="stages">
      <button
        v-for="row in rows"
        :key="row.stage.id"
        type="button"
        class="stage chart-row"
        :data-mark="row.stage.id"
        :tabindex="roving.tabbable.value === row.stage.id ? 0 : -1"
        @focus="roving.onFocus(row.stage.id)"
        @keydown="roving.onKeydown"
        @click="emit('select', row.stage.id)"
      >
        <span class="label">{{ row.stage.label }}</span>
        <svg class="shape" :viewBox="`0 0 ${SHAPE_WIDTH} ${SHAPE_HEIGHT}`" preserveAspectRatio="none" aria-hidden="true">
          <polygon :points="row.points" :style="{ fill: row.color }" />
        </svg>
        <span class="figures">
          <b class="n-num">{{ row.value }}</b>
          <small v-if="row.conversion" class="n-num"
            ><span class="sr-only">{{ i18n.t('nebula.chart.conversion') }} </span>{{ row.conversion }}</small
          >
        </span>
      </button>
    </div>
    <ChartDataTable v-if="rows.length" :caption="ariaLabel" :head="table.head" :rows="table.rows" />
  </div>
</template>

<style scoped src="../styles/chart.css"></style>

<style scoped>
.stages {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
}
.stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) minmax(var(--sp-9), auto);
  align-items: stretch;
  gap: var(--sp-3);
  min-height: max(var(--tap), var(--h-row));
  padding: 0 var(--sp-2);
}
.label,
.figures {
  display: flex;
  align-items: center;
  min-width: 0;
}
.figures {
  flex-direction: column;
  align-items: flex-end;
  justify-content: center;
}
.figures small {
  color: var(--text-2);
}
.shape {
  width: 100%;
  height: 100%;
  min-height: var(--tap);
}
</style>
