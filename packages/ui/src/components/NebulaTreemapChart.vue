<script setup lang="ts">
import { computed, useId } from 'vue'
import { useI18n } from '../utils/i18n'
import { hasColor, seriesColor } from '../utils/chartPalette'
import { formatShare as shareOf } from '../utils/chartFormat'
import type { ChartNode, ChartTooltipItem } from '../utils/chartTypes'
import { formatNumber } from '../utils/region'
import { MAX_TREEMAP_DEPTH, squarify, usable } from '../utils/treemapLayout'
import { useActiveMark, useRovingMarks } from '../utils/useRovingMarks'
import ChartDataTable from './internal/ChartDataTable.vue'

const TREE_WIDTH = 480
const TREE_HEIGHT = 300
const PAD = 4
const LABEL_MIN_WIDTH = 64
const LABEL_MIN_HEIGHT = 24
const LABEL_INSET = 8
const LABEL_LINE = 16

const props = defineProps<{ nodes: ChartNode[]; ariaLabel: string; region?: string }>()
const emit = defineEmits<{ select: [id: string] }>()
const i18n = useI18n()
const uid = useId()

const format = (value: number) => formatNumber(value, {}, { region: props.region })
const formatShare = (value: number) => shareOf(value, props.region)
const layout = computed(() => squarify(Array.isArray(props.nodes) ? props.nodes : [], TREE_WIDTH, TREE_HEIGHT, PAD))
const total = computed(() => layout.value.filter((rect) => rect.depth === 0).reduce((sum, rect) => sum + rect.node.value, 0))
const empty = computed(() => layout.value.length === 0)

const colors = computed(() => {
  const map = new Map<string, string>()
  const walk = (list: ChartNode[], inherited: string | undefined, depth: number) =>
    list.forEach((node, index) => {
      const color = hasColor(node.color) ? node.color : (inherited ?? seriesColor(index))
      map.set(node.id, color)
      if (depth + 1 < MAX_TREEMAP_DEPTH) walk(Array.isArray(node.children) ? node.children : [], color, depth + 1)
    })
  walk(Array.isArray(props.nodes) ? props.nodes : [], undefined, 0)
  return map
})
const shapes = computed(() =>
  layout.value.map((rect) => ({
    id: rect.node.id,
    label: rect.node.label,
    value: rect.node.value,
    leaf: rect.depth + 1 >= MAX_TREEMAP_DEPTH || !(Array.isArray(rect.node.children) ? rect.node.children : []).some(usable),
    color: colors.value.get(rect.node.id) ?? seriesColor(0),
    x: rect.x,
    y: rect.y,
    width: rect.width,
    height: rect.height,
    showLabel: rect.width >= LABEL_MIN_WIDTH && rect.height >= LABEL_MIN_HEIGHT,
    name: `${rect.node.label}: ${format(rect.node.value)} (${formatShare(total.value > 0 ? rect.node.value / total.value : 0)})`,
  })),
)
const marks = computed(() => shapes.value.filter((shape) => shape.leaf))
const roving = useRovingMarks(() => marks.value.map((shape) => shape.id))
const { active, release, onFocus, onKey } = useActiveMark(roving)
const current = computed(() => marks.value.find((shape) => shape.id === active.value) ?? null)
const tooltipItems = computed<ChartTooltipItem[]>(() =>
  current.value ? [{ id: current.value.id, label: current.value.label, value: format(current.value.value), color: current.value.color }] : [],
)

const choose = (id: string) => emit('select', id)
const table = computed(() => ({
  head: [i18n.t('nebula.chart.item'), i18n.t('nebula.chart.value'), i18n.t('nebula.chart.share')],
  rows: marks.value.map((shape) => ({
    head: shape.label,
    cells: [format(shape.value), formatShare(total.value > 0 ? shape.value / total.value : 0)],
  })),
}))
const pick = (row: number) => choose(marks.value[row].id)
</script>

<template>
  <div class="chart" role="group" :aria-label="ariaLabel" :aria-describedby="`${uid}-hint`">
    <span :id="`${uid}-hint`" class="sr-only">{{ i18n.t('nebula.chart.hint') }}</span>
    <p v-if="empty" class="chart-empty">{{ i18n.t('nebula.chart.empty') }}</p>
    <div v-else class="chart-scroll" tabindex="-1">
      <div :ref="(element) => (roving.root.value = element as HTMLElement | null)" class="chart-plot" :style="{ minWidth: `${TREE_WIDTH}px` }">
        <svg class="chart-svg" :viewBox="`0 0 ${TREE_WIDTH} ${TREE_HEIGHT}`">
          <template v-for="shape in shapes" :key="shape.id">
            <rect
              v-if="shape.leaf"
              class="chart-mark tile"
              role="button"
              :data-mark="shape.id"
              :tabindex="roving.tabbable.value === shape.id ? 0 : -1"
              :aria-label="shape.name"
              :x="shape.x"
              :y="shape.y"
              :width="shape.width"
              :height="shape.height"
              :style="{ fill: shape.color }"
              @focus="onFocus(shape.id)"
              @blur="release"
              @pointerenter="active = shape.id"
              @pointerleave="release"
              @click="choose(shape.id)"
              @keydown="onKey($event, () => choose(shape.id))"
            />
            <rect v-else class="group" :x="shape.x" :y="shape.y" :width="shape.width" :height="shape.height" :style="{ stroke: shape.color }" />
            <text v-if="shape.showLabel" class="tile-label" :x="shape.x + LABEL_INSET" :y="shape.y + LABEL_LINE">{{ shape.label }}</text>
          </template>
        </svg>
        <div v-if="current" class="glass chart-tip" aria-hidden="true" :style="{ left: `${((current.x + current.width / 2) / TREE_WIDTH) * 100}%` }">
          <slot name="tooltip" :id="current.id" :items="tooltipItems">
            <span v-for="item in tooltipItems" :key="item.id" class="chart-tip-row">
              <i class="chart-swatch" :style="{ background: item.color }" />{{ item.label }}<b class="n-num">{{ item.value }}</b>
            </span>
          </slot>
        </div>
      </div>
    </div>
    <ChartDataTable v-if="!empty" pickable :caption="ariaLabel" :head="table.head" :rows="table.rows" @pick="pick" />
  </div>
</template>

<style scoped src="../styles/chart.css"></style>

<style scoped>
.chart-plot {
  position: relative;
}
.tile {
  stroke: var(--card);
  stroke-width: 1;
}
.tile:focus-visible {
  stroke: var(--text);
  stroke-width: 3;
}
.group {
  fill: none;
  stroke-width: 2;
  pointer-events: none;
}
.tile-label {
  fill: var(--text);
  stroke: var(--card);
  stroke-width: 3;
  paint-order: stroke;
  font-family: var(--font-ui);
  font-size: var(--fs-xs);
  pointer-events: none;
}
</style>
