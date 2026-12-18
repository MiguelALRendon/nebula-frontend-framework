<script setup lang="ts">
import { AXIS_BASELINE, AXIS_GAP, CHART_MARGIN } from '../../utils/chartScale'

const props = withDefaults(
  defineProps<{ ticks: number[]; y: (value: number) => number; format: (value: number) => string; width: number; side?: 'primary' | 'secondary' }>(),
  { side: 'primary' },
)
</script>

<template>
  <g class="axis" :class="props.side">
    <template v-for="tick in props.ticks" :key="tick">
      <g v-if="props.side === 'primary'">
        <line class="chart-grid" :x1="CHART_MARGIN.left" :x2="props.width - CHART_MARGIN.right" :y1="props.y(tick)" :y2="props.y(tick)" />
        <text class="chart-label n-num" text-anchor="end" :x="CHART_MARGIN.left - AXIS_GAP" :y="props.y(tick) + AXIS_BASELINE">{{ props.format(tick) }}</text>
      </g>
      <text v-else class="chart-label n-num" text-anchor="start" :x="props.width - CHART_MARGIN.right + AXIS_GAP" :y="props.y(tick) + AXIS_BASELINE">
        {{ props.format(tick) }}
      </text>
    </template>
  </g>
</template>

<style scoped src="../../styles/chart.css"></style>
