<script setup lang="ts">
import { computed } from 'vue'
import { spaceVar } from '../utils/spacing'

const props = withDefaults(defineProps<{ columns?: number | string; gap?: number; minItemWidth?: string }>(), { columns: 1, gap: 4 })

const TRACK = /^[\w\s().,%/*+-]+$/

const template = computed(() => {
  if (typeof props.minItemWidth === 'string' && props.minItemWidth.trim() !== '' && TRACK.test(props.minItemWidth))
    return `repeat(auto-fill, minmax(min(${props.minItemWidth.trim()}, 100%), 1fr))`
  const raw = typeof props.columns === 'string' && /^\d+$/.test(props.columns.trim()) ? Number(props.columns) : props.columns
  if (typeof raw === 'string' && raw.trim() !== '' && TRACK.test(raw)) return raw.trim()
  const count = typeof raw === 'number' && Number.isFinite(raw) ? Math.max(1, Math.floor(raw)) : 1
  return `repeat(${count}, minmax(0, 1fr))`
})
const style = computed(() => ({ gridTemplateColumns: template.value, gap: spaceVar(props.gap) }))
</script>

<template>
  <div class="grid" :style="style"><slot /></div>
</template>

<style scoped>
.grid {
  overflow-wrap: anywhere;
  display: grid;
  min-width: 0;
}
.grid > :deep(*) {
  min-width: 0;
}
</style>
