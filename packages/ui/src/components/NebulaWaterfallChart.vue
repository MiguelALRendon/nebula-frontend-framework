<script setup lang="ts">
import { computed, useId } from 'vue'
import { useI18n } from '../utils/i18n'
import { axisScale, CHART_BOTTOM, CHART_HEIGHT, CHART_MARGIN, CHART_TOP, chartWidth, isFiniteNumber, LABEL_OFFSET, labelStep } from '../utils/chartScale'
import { seriesColor } from '../utils/chartPalette'
import type { ChartSelection, ChartStep } from '../utils/chartTypes'
import { formatNumber } from '../utils/region'
import { useActiveMark, useRovingMarks } from '../utils/useRovingMarks'
import NebulaIcon from './NebulaIcon.vue'
import ChartDataTable from './internal/ChartDataTable.vue'
import ChartYAxis from './internal/ChartYAxis.vue'

const STEP_ZONE = 56
const HEAD_ROOM = 36
const BAR_SHARE = 0.6
const ICON_SIZE = 12
const ICON_GAP = 20
const LABEL_GAP = 4

const props = withDefaults(defineProps<{ steps: ChartStep[]; dataToggle?: boolean; ariaLabel: string; region?: string }>(), { dataToggle: false })
const emit = defineEmits<{ select: [id: string] }>()
const i18n = useI18n()
const uid = useId()

const count = computed(() => props.steps.length)
const width = computed(() => chartWidth(count.value, STEP_ZONE))
const band = computed(() => (width.value - CHART_MARGIN.left - CHART_MARGIN.right) / Math.max(1, count.value))
const top = CHART_TOP + HEAD_ROOM
const bottom = CHART_BOTTOM
const every = computed(() => labelStep(band.value))
const format = (value: number) => formatNumber(value, {}, { region: props.region })
const signed = (value: number) => formatNumber(value, { signDisplay: 'exceptZero' }, { region: props.region })

const spans = computed(() => {
  let running = 0
  return props.steps.map((step) => {
    const value = isFiniteNumber(step.value) ? step.value : 0
    const total = step.kind === 'total'
    const start = total ? 0 : running
    const end = total ? value : running + value
    running = end
    return { step, value, total, start, end }
  })
})
const axis = computed(() =>
  axisScale(
    spans.value.flatMap((span) => [span.start, span.end]),
    top,
    bottom,
    true,
  ),
)
const xAt = (index: number) => CHART_MARGIN.left + (index + 0.5) * band.value

const bars = computed(() =>
  spans.value.map((span, index) => {
    const upper = Math.max(span.start, span.end)
    const lower = Math.min(span.start, span.end)
    const gain = span.value > 0
    const loss = span.value < 0
    const kind = span.total ? 'total' : gain ? 'increase' : loss ? 'decrease' : null
    const color = span.total ? seriesColor(0, span.step.color) : (span.step.color ?? (gain ? 'var(--success-ic)' : loss ? 'var(--error-ic)' : seriesColor(0)))
    const text = span.total ? format(span.value) : signed(span.value)
    return {
      id: span.step.id,
      index,
      x: xAt(index) - (band.value * BAR_SHARE) / 2,
      y: axis.value.y(upper),
      width: band.value * BAR_SHARE,
      height: axis.value.y(lower) - axis.value.y(upper),
      color,
      text,
      icon: span.total ? undefined : gain ? 'up' : loss ? 'arrowdown' : undefined,
      name: `${span.step.label}: ${kind ? `${i18n.t(`nebula.chart.${kind}`)} ` : ''}${text}`,
    }
  }),
)
const roving = useRovingMarks(() => props.steps.map((entry) => entry.id))
const table = computed(() => ({
  head: [i18n.t('nebula.chart.step'), i18n.t('nebula.chart.value'), i18n.t('nebula.chart.total')],
  rows: bars.value.map((bar, index) => ({ head: props.steps[index].label, cells: [bar.text, format(spans.value[index].end)] })),
}))
const pick = (row: number) => emit('select', props.steps[row].id)
const { onKey } = useActiveMark(roving)
</script>

<template>
  <div class="chart" role="group" :aria-label="ariaLabel" :aria-describedby="`${uid}-hint`">
    <span :id="`${uid}-hint`" class="sr-only">{{ i18n.t('nebula.chart.hint') }}</span>
    <p v-if="count === 0" class="chart-empty">{{ i18n.t('nebula.chart.empty') }}</p>
    <div v-else class="chart-scroll" tabindex="-1">
      <div :ref="(element) => (roving.root.value = element as HTMLElement | null)" class="chart-plot" :style="{ minWidth: `${width}px` }">
        <svg class="chart-svg" :viewBox="`0 0 ${width} ${CHART_HEIGHT}`">
          <ChartYAxis :ticks="axis.ticks" :y="axis.y" :format="format" :width="width" />
          <template v-for="(entry, index) in steps" :key="entry.id">
            <text v-if="index % every === 0" class="chart-label" text-anchor="middle" :x="xAt(index)" :y="bottom + LABEL_OFFSET">{{ entry.label }}</text>
          </template>
          <template v-for="bar in bars" :key="bar.id">
            <rect
              class="chart-mark bar"
              role="button"
              :data-mark="bar.id"
              :tabindex="roving.tabbable.value === bar.id ? 0 : -1"
              :aria-label="bar.name"
              :x="bar.x"
              :y="bar.y"
              :width="bar.width"
              :height="bar.height"
              :style="{ fill: bar.color }"
              @focus="roving.onFocus(bar.id)"
              @click="emit('select', bar.id)"
              @keydown="onKey($event, () => emit('select', bar.id))"
            />
            <g
              v-if="bar.icon"
              class="mark-icon"
              :transform="`translate(${xAt(bar.index) - ICON_SIZE / 2},${bar.y - ICON_GAP - ICON_SIZE})`"
              :style="{ color: bar.color }"
            >
              <NebulaIcon :name="bar.icon" :size="ICON_SIZE" />
            </g>
            <text class="chart-label n-num value" text-anchor="middle" :x="xAt(bar.index)" :y="bar.y - LABEL_GAP">{{ bar.text }}</text>
          </template>
        </svg>
      </div>
    </div>
    <ChartDataTable v-if="count" pickable :toggle="dataToggle" :caption="ariaLabel" :head="table.head" :rows="table.rows" @pick="pick" />
  </div>
</template>

<style scoped src="../styles/chart.css"></style>

<style scoped>
.chart-plot {
  position: relative;
}
.bar {
  stroke: var(--card);
  stroke-width: 1;
}
.bar:focus-visible {
  stroke: var(--text);
  stroke-width: 2;
}
.value {
  fill: var(--text);
  font-weight: var(--fw-strong);
}
</style>
