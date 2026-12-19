<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../utils/i18n'
import { seriesColor } from '../utils/chartPalette'
import type { ChartLegendItem } from '../utils/chartTypes'
import { useRovingMarks } from '../utils/useRovingMarks'
import NebulaIcon from './NebulaIcon.vue'

const ICON_SIZE = 16

const props = withDefaults(
  defineProps<{ items: ChartLegendItem[]; modelValue: string[]; orientation?: 'horizontal' | 'vertical'; minActive?: number; ariaLabel?: string }>(),
  { orientation: 'horizontal', minActive: 0 },
)
const emit = defineEmits<{ 'update:modelValue': [ids: string[]] }>()
const i18n = useI18n()

const entries = computed(() => {
  const seen = new Set<string>()
  return (Array.isArray(props.items) ? props.items : [])
    .map((item, position) => ({ item, position }))
    .filter(({ item }) => !seen.has(item.id) && !!seen.add(item.id))
})
const active = computed(() => new Set(Array.isArray(props.modelValue) ? props.modelValue : []))
const rows = computed(() => entries.value.map(({ item, position }) => ({ item, color: seriesColor(position, item.color), on: active.value.has(item.id) })))
const floor = computed(() => (Number.isInteger(props.minActive) ? Math.max(0, props.minActive) : 0))
const activeCount = computed(() => rows.value.filter((row) => row.on).length)
const roving = useRovingMarks(() => rows.value.map((row) => row.item.id))

function toggle(id: string): void {
  const row = rows.value.find((entry) => entry.item.id === id)
  if (!row || (row.on && activeCount.value <= floor.value)) return
  emit(
    'update:modelValue',
    rows.value.filter((entry) => (entry.item.id === id ? !entry.on : entry.on)).map((entry) => entry.item.id),
  )
}
</script>

<template>
  <div
    :ref="(element) => (roving.root.value = element as HTMLElement | null)"
    class="legend"
    :class="orientation"
    role="group"
    :aria-label="ariaLabel ?? i18n.t('nebula.chart.legend')"
  >
    <button
      v-for="row in rows"
      :key="row.item.id"
      type="button"
      class="legend-item"
      :class="{ off: !row.on }"
      :aria-pressed="row.on"
      :data-mark="row.item.id"
      :tabindex="roving.tabbable.value === row.item.id ? 0 : -1"
      @focus="roving.onFocus(row.item.id)"
      @keydown="roving.onKeydown"
      @click="toggle(row.item.id)"
    >
      <slot name="item" :item="row.item" :active="row.on">
        <i class="swatch" :style="{ background: row.color }" />
        <span class="text">{{ row.item.label }}</span>
        <NebulaIcon v-if="!row.on" class="eye" name="eye" :size="ICON_SIZE" />
      </slot>
    </button>
  </div>
</template>

<style scoped>
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-1) var(--sp-2);
  min-width: 0;
  font-size: var(--fs-sm);
}
.legend.vertical {
  flex-direction: column;
  align-items: stretch;
}
.legend-item {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  min-width: var(--tap);
  min-height: max(var(--tap), var(--h-row));
  padding: 0 var(--sp-2);
  border: 0;
  border-radius: var(--r-sm);
  background: transparent;
  color: var(--text);
  font: inherit;
  text-align: start;
  cursor: pointer;
  overflow-wrap: anywhere;
}
.legend-item:hover {
  background: var(--card-sunken);
}
.legend-item:focus-visible {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: 0;
}
.swatch {
  flex: none;
  width: var(--sp-3);
  height: var(--sp-3);
  border-radius: 50%;
  box-shadow: var(--ring-primary);
}
.off .text {
  color: var(--text-2);
  text-decoration: line-through;
}
.off .swatch {
  opacity: var(--op-disabled);
}
.eye {
  flex: none;
  color: var(--text-2);
}
</style>
