<script setup lang="ts">
import { computed, useId } from 'vue'
import { useI18n } from '../../utils/i18n'
import { CHART_BOTTOM, CHART_HEIGHT, CHART_MARGIN, CHART_TOP, chartWidth, LABEL_OFFSET, labelStep } from '../../utils/chartScale'
import type { ChartTooltipItem } from '../../utils/chartTypes'
import { useChartCursor } from '../../utils/useChartCursor'
import ChartDataTable from './ChartDataTable.vue'

const props = defineProps<{ categories: string[]; empty: boolean; ariaLabel: string; itemsAt: (index: number) => ChartTooltipItem[] }>()
const emit = defineEmits<{ cursor: [index: number | null] }>()
const i18n = useI18n()
const uid = useId()

const count = computed(() => props.categories.length)
const width = computed(() => chartWidth(count.value))
const zone = computed(() => (width.value - CHART_MARGIN.left - CHART_MARGIN.right) / Math.max(1, count.value))
const { roving, cursor, pinned, plot, onMove, onLeave, toggle, onKey, onFocus } = useChartCursor({
  count: () => count.value,
  width: () => width.value,
  zone: () => zone.value,
  onChange: (index) => emit('cursor', index),
})
const step = computed(() => labelStep(zone.value))
const xAt = (index: number) => CHART_MARGIN.left + (index + 0.5) * zone.value
const frame = computed(() => ({ width: width.value, zone: zone.value, xAt }))

const nameAt = (index: number) =>
  `${props.categories[index]}: ${props
    .itemsAt(index)
    .map((item) => `${item.label} ${item.value}`)
    .join(', ')}`
const tooltipItems = computed(() => (cursor.value === null ? [] : props.itemsAt(cursor.value)))
const table = computed(() => ({
  head: [i18n.t('nebula.chart.category'), ...props.itemsAt(0).map((item) => item.label)],
  rows: props.categories.map((category, index) => ({ head: category, cells: props.itemsAt(index).map((item) => item.value) })),
}))
</script>

<template>
  <div class="chart" role="group" :aria-label="props.ariaLabel" :aria-describedby="`${uid}-hint`">
    <span :id="`${uid}-hint`" class="sr-only">{{ i18n.t('nebula.chart.hint') }}</span>
    <p v-if="props.empty" class="chart-empty">{{ i18n.t('nebula.chart.empty') }}</p>
    <div v-else class="chart-scroll" tabindex="-1">
      <div :ref="(element) => (roving.root.value = element as HTMLElement | null)" class="chart-plot" :style="{ minWidth: `${width}px` }">
        <svg ref="plot" class="chart-svg" :viewBox="`0 0 ${width} ${CHART_HEIGHT}`" @pointermove="onMove" @pointerleave="onLeave">
          <slot name="axes" v-bind="frame" />
          <template v-for="(category, index) in props.categories" :key="index">
            <text
              v-if="index % step === 0"
              class="chart-label"
              :class="{ on: cursor === index }"
              text-anchor="middle"
              :x="xAt(index)"
              :y="CHART_BOTTOM + LABEL_OFFSET"
            >
              {{ category }}
            </text>
          </template>
          <slot name="series" v-bind="frame" />
          <line v-if="cursor !== null" class="chart-cursor" :x1="xAt(cursor)" :x2="xAt(cursor)" :y1="CHART_TOP" :y2="CHART_BOTTOM" />
          <rect
            v-for="(category, index) in props.categories"
            :key="`z${index}`"
            class="chart-mark"
            role="button"
            :data-mark="`c${index}`"
            :tabindex="roving.tabbable.value === `c${index}` ? 0 : -1"
            :aria-label="nameAt(index)"
            :aria-pressed="pinned === index"
            :x="CHART_MARGIN.left + index * zone"
            :y="CHART_TOP"
            :width="zone"
            :height="CHART_BOTTOM - CHART_TOP"
            @focus="onFocus(index)"
            @blur="onLeave"
            @click="toggle(index)"
            @keydown="onKey($event, index)"
          />
        </svg>
        <div v-if="cursor !== null" class="glass chart-tip" aria-hidden="true" :style="{ left: `${(xAt(cursor) / width) * 100}%` }">
          <slot name="tooltip" :index="cursor" :items="tooltipItems">
            <strong>{{ props.categories[cursor] }}</strong>
            <span v-for="item in tooltipItems" :key="item.id" class="chart-tip-row">
              <i class="chart-swatch" :style="{ background: item.color }" />{{ item.label }}<b class="n-num">{{ item.value }}</b>
            </span>
          </slot>
        </div>
      </div>
    </div>
    <ChartDataTable v-if="!props.empty" :caption="props.ariaLabel" :head="table.head" :rows="table.rows" />
  </div>
</template>

<style scoped src="../../styles/chart.css"></style>

<style scoped>
.chart-plot {
  position: relative;
}
</style>
