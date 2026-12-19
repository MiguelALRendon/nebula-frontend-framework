<script setup lang="ts">
import { computed } from 'vue'
import NebulaIcon from '../components/NebulaIcon.vue'
import SparkPlot from '../components/internal/SparkPlot.vue'
import { useI18n } from '../utils/i18n'
import { ICON_SIZE } from '../utils/iconSizes'
import { isFiniteNumber } from '../utils/chartScale'
import { useChartWarning } from '../utils/useChartWarning'

const WIDTH = 100
const TOP = 4
const SPAN = 24
const props = defineProps<{ data: number[]; tone?: 'up' | 'down' }>()
const i18n = useI18n()
const clean = computed(() => (Array.isArray(props.data) ? props.data.filter(isFiniteNumber) : []))
const pts = computed(() => {
  const values = clean.value
  if (values.length === 0) return ''
  if (values.length === 1) return `0,${TOP + SPAN / 2} ${WIDTH},${TOP + SPAN / 2}`
  const high = Math.max(...values)
  const low = Math.min(...values)
  return values.map((v, i) => `${(i / (values.length - 1)) * WIDTH},${TOP + SPAN - ((v - low) / (high - low || 1)) * SPAN}`).join(' ')
})
const state = computed(() => (props.tone === 'up' || props.tone === 'down' ? props.tone : undefined))
const toneName = computed(() => (state.value === 'up' ? 'success' : 'error'))
useChartWarning(() => props.tone !== undefined && state.value === undefined, 'nebula.sparkline.badTone')
</script>

<template>
  <span v-if="state" class="sp-state" :class="`t-${toneName}`">
    <SparkPlot :points="pts" />
    <NebulaIcon :name="state === 'up' ? 'trendup' : 'trenddown'" :size="ICON_SIZE.small" />
    <span class="sr-only">{{ i18n.t(`nebula.sparkline.${state}`) }}</span>
  </span>
  <SparkPlot v-else :points="pts" />
</template>

<style scoped src="../styles/tones.css"></style>

<style scoped>
.sp-state {
  --spark-ink: var(--tone-ic);
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  color: var(--tone-ic);
}
</style>
