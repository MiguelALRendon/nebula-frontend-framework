<script setup lang="ts">
import { computed, useId } from 'vue'
import { useI18n } from '../utils/i18n'
import { isFiniteNumber } from '../utils/chartScale'
import { seriesColor } from '../utils/chartPalette'
import type { ChartSeries, ChartTooltipItem, RadarSelection } from '../utils/chartTypes'
import { formatNumber } from '../utils/region'
import { useActiveMark, useRovingMarks } from '../utils/useRovingMarks'
import ChartDataTable from './internal/ChartDataTable.vue'

const SIZE = 360
const CENTER = SIZE / 2
const RADIUS = 110
const RINGS = 4
const LABEL_GAP = 20
const LABEL_BASELINE = 4
const POINT_RADIUS = 4
const HIT_RADIUS = 12
const MIN_AXES = 3
const FULL_TURN = Math.PI * 2
const SIDE_BIAS = 0.3
const AREA_SHARE = 18

const props = withDefaults(defineProps<{ axes: string[]; series: ChartSeries[]; max?: number; hiddenIds?: string[]; ariaLabel: string; region?: string }>(), {
  hiddenIds: () => [],
})
const emit = defineEmits<{ select: [selection: RadarSelection] }>()
const i18n = useI18n()
const uid = useId()

const count = computed(() => props.axes.length)
const visible = computed(() => props.series.map((entry, position) => ({ entry, position })).filter(({ entry }) => !props.hiddenIds.includes(entry.id)))
const tooFew = computed(() => count.value < MIN_AXES)
const empty = computed(() => tooFew.value || visible.value.length === 0)
const format = (value: number) => formatNumber(value, {}, { region: props.region })

const valueAt = (entry: ChartSeries, axis: number) => (isFiniteNumber(entry.values[axis]) ? Math.max(0, entry.values[axis]) : 0)
const ceiling = computed(() => {
  if (isFiniteNumber(props.max) && props.max > 0) return props.max
  const largest = Math.max(0, ...visible.value.flatMap(({ entry }) => props.axes.map((_, axis) => valueAt(entry, axis))))
  return largest > 0 ? largest : 1
})
const angle = (axis: number) => -Math.PI / 2 + (FULL_TURN * axis) / Math.max(1, count.value)
const at = (axis: number, radius: number) => ({ x: CENTER + Math.cos(angle(axis)) * radius, y: CENTER + Math.sin(angle(axis)) * radius })
const reach = (entry: ChartSeries, axis: number) => (Math.min(valueAt(entry, axis), ceiling.value) / ceiling.value) * RADIUS
const pointsOf = (radii: number[]) => radii.map((radius, axis) => `${at(axis, radius).x},${at(axis, radius).y}`).join(' ')

const rings = computed(() =>
  Array.from({ length: RINGS }, (_, ring) => ({
    value: (ceiling.value * (ring + 1)) / RINGS,
    points: pointsOf(props.axes.map(() => (RADIUS * (ring + 1)) / RINGS)),
    label: at(0, (RADIUS * (ring + 1)) / RINGS),
  })),
)
const spokes = computed(() =>
  props.axes.map((label, axis) => ({ label, end: at(axis, RADIUS), text: at(axis, RADIUS + LABEL_GAP), side: Math.cos(angle(axis)) })),
)
const shapes = computed(() =>
  visible.value.map(({ entry, position }) => ({
    id: entry.id,
    label: entry.label,
    color: seriesColor(position, entry.color),
    points: pointsOf(props.axes.map((_, axis) => reach(entry, axis))),
    dots: props.axes.map((axis, index) => {
      const spot = at(index, reach(entry, index))
      const raw = entry.values[index]
      return {
        id: `s${position}a${index}`,
        axis: index,
        x: spot.x,
        y: spot.y,
        color: seriesColor(position, entry.pointColors?.[index] ?? entry.color),
        name: `${entry.label}, ${axis}: ${isFiniteNumber(raw) ? format(raw) : i18n.t('nebula.chart.noData')}`,
      }
    }),
  })),
)
const marks = computed(() => shapes.value.flatMap((shape) => shape.dots.map((dot) => ({ ...dot, seriesId: shape.id }))))
const roving = useRovingMarks(() => marks.value.map((mark) => mark.id))
const { active, release, onFocus, onKey } = useActiveMark(roving)
const current = computed(() => marks.value.find((mark) => mark.id === active.value) ?? null)
const tooltipItems = computed<ChartTooltipItem[]>(() =>
  current.value
    ? visible.value.map(({ entry, position }) => ({
        id: entry.id,
        label: entry.label,
        value: isFiniteNumber(entry.values[current.value!.axis]) ? format(entry.values[current.value!.axis]) : '',
        color: seriesColor(position, entry.pointColors?.[current.value!.axis] ?? entry.color),
      }))
    : [],
)

const choose = (seriesId: string, axis: number) => emit('select', { seriesId, axis })
const table = computed(() => ({
  head: [i18n.t('nebula.chart.axis'), ...visible.value.map(({ entry }) => entry.label)],
  rows: props.axes.map((axis, index) => ({
    head: axis,
    cells: visible.value.map(({ entry }) => (isFiniteNumber(entry.values[index]) ? format(entry.values[index]) : '')),
  })),
}))
const pick = (row: number, column: number) => choose(visible.value[column].entry.id, row)
const anchorOf = (side: number) => (side > SIDE_BIAS ? 'start' : side < -SIDE_BIAS ? 'end' : 'middle')
</script>

<template>
  <div class="chart" role="group" :aria-label="ariaLabel" :aria-describedby="`${uid}-hint`">
    <span :id="`${uid}-hint`" class="sr-only">{{ i18n.t('nebula.chart.hint') }}</span>
    <p v-if="empty" class="chart-empty">{{ tooFew && count > 0 ? i18n.t('nebula.chart.minAxes') : i18n.t('nebula.chart.empty') }}</p>
    <div v-else class="chart-scroll" tabindex="-1">
      <div :ref="(element) => (roving.root.value = element as HTMLElement | null)" class="chart-plot" :style="{ minWidth: `${SIZE}px` }">
        <svg class="chart-svg" :viewBox="`0 0 ${SIZE} ${SIZE}`">
          <polygon v-for="(ring, index) in rings" :key="`g${index}`" class="ring" :points="ring.points" />
          <text
            v-for="(ring, index) in rings"
            :key="`v${index}`"
            class="chart-label n-num"
            text-anchor="start"
            :x="ring.label.x + POINT_RADIUS"
            :y="ring.label.y"
          >
            {{ format(ring.value) }}
          </text>
          <g v-for="(spoke, index) in spokes" :key="`a${index}`">
            <line class="chart-grid" :x1="CENTER" :y1="CENTER" :x2="spoke.end.x" :y2="spoke.end.y" />
            <text class="chart-label" :text-anchor="anchorOf(spoke.side)" :x="spoke.text.x" :y="spoke.text.y + LABEL_BASELINE">{{ spoke.label }}</text>
          </g>
          <g v-for="shape in shapes" :key="shape.id">
            <polygon
              class="area"
              :points="shape.points"
              :style="{ fill: `color-mix(in srgb, ${shape.color} ${AREA_SHARE}%, transparent)`, stroke: shape.color }"
            />
            <g v-for="dot in shape.dots" :key="dot.id">
              <circle class="dot" :cx="dot.x" :cy="dot.y" :r="POINT_RADIUS" :style="{ fill: dot.color }" />
              <circle
                class="chart-mark"
                role="button"
                :data-mark="dot.id"
                :tabindex="roving.tabbable.value === dot.id ? 0 : -1"
                :aria-label="dot.name"
                :cx="dot.x"
                :cy="dot.y"
                :r="HIT_RADIUS"
                @focus="onFocus(dot.id)"
                @blur="release"
                @pointerenter="active = dot.id"
                @pointerleave="release"
                @click="choose(shape.id, dot.axis)"
                @keydown="onKey($event, () => choose(shape.id, dot.axis))"
              />
            </g>
          </g>
        </svg>
        <div v-if="current" class="glass chart-tip" aria-hidden="true" :style="{ left: `${(current.x / SIZE) * 100}%` }">
          <slot name="tooltip" :axis="current.axis" :items="tooltipItems">
            <strong>{{ axes[current.axis] }}</strong>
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
.ring {
  fill: none;
  stroke: var(--divider);
  stroke-width: 1;
}
.area {
  stroke-width: 2.5;
  stroke-linejoin: round;
  pointer-events: none;
}
.dot {
  stroke: var(--card);
  stroke-width: 1.5;
  pointer-events: none;
}
.chart-mark:focus-visible {
  stroke: var(--text);
  stroke-width: 3;
}
</style>
