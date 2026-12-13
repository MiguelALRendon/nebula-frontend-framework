<script lang="ts">
export type { TabsItem } from './internal/PanelTab.vue'
</script>

<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import PanelTab, { type TabsItem } from './internal/PanelTab.vue'
import { useI18n } from '../utils/i18n'
import { useLiquidIndicator } from '../utils/useLiquidIndicator'
import { domId } from '../utils/domId'
import { rovingTarget } from '../utils/roving'
import { duplicatedIds, uniqueById } from '../utils/shell/tabs'

const props = defineProps<{ items: TabsItem[]; modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const i18n = useI18n()
const uid = useId()
const strip = ref<HTMLElement | null>(null)

const items = computed(() => uniqueById(props.items))
const enabled = computed(() => items.value.filter((item) => !item.disabled))
const active = computed(() => enabled.value.find((item) => item.id === props.modelValue))
const stop = computed(() => (active.value ?? enabled.value[0])?.id)
const tabId = (id: string) => domId(uid, 'tab', id)
const panelId = (id: string) => domId(uid, 'panel', id)

const selector = () => `[id="${tabId(active.value?.id ?? '')}"]`
const { style, measure } = useLiquidIndicator(strip, selector)

watch(
  () => [props.modelValue, props.items],
  () => measure(),
  { deep: true, flush: 'post' },
)

watch(
  () => duplicatedIds(props.items).join(', '),
  (ids) => {
    if (ids) console.warn(`NebulaTabs: ids de pestaña repetidos; solo se pinta la primera de: ${ids}.`)
  },
  { immediate: true },
)

function select(id: string): void {
  if (id !== props.modelValue) emit('update:modelValue', id)
}

function keydown(id: string, event: KeyboardEvent): void {
  const next = rovingTarget(enabled.value, id, event.key, 'horizontal')
  if (!next) return
  event.preventDefault()
  select(next.id)
  strip.value?.querySelector<HTMLElement>(`[id="${tabId(next.id)}"]`)?.focus()
}
</script>

<template>
  <div class="n-ptabs">
    <div ref="strip" class="pt-strip">
      <span class="pt-liquid" :style="style" aria-hidden="true" />
      <div class="pt-list" role="tablist" :aria-label="i18n.t('nebula.nebulatabs.label')">
        <PanelTab
          v-for="item in items"
          :key="item.id"
          :item="item"
          :selected="active?.id === item.id"
          :focusable="stop === item.id"
          :tab-id="tabId(item.id)"
          :panel-id="panelId(item.id)"
          @select="select(item.id)"
          @key="(event) => keydown(item.id, event)"
        />
      </div>
    </div>
    <div v-if="active" :id="panelId(active.id)" :key="active.id" class="pt-panel" role="tabpanel" :aria-labelledby="tabId(active.id)" tabindex="0">
      <slot :name="`panel-${active.id}`" />
    </div>
  </div>
</template>

<style scoped>
.n-ptabs {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
  color: var(--text);
}
.pt-strip {
  position: relative;
  min-width: 0;
  padding: var(--sp-2);
  overflow-x: auto;
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: var(--card-shadow);
  scrollbar-width: none;
}
.pt-strip::-webkit-scrollbar {
  display: none;
}
.pt-liquid {
  position: absolute;
  z-index: 0;
  top: var(--sp-2);
  bottom: var(--sp-2);
  left: 0;
  border-radius: var(--r-pill);
  background: var(--primary-tint);
  box-shadow: var(--elev-1), var(--ring-primary);
  pointer-events: none;
  transition:
    transform var(--dur) var(--ease-spring),
    width var(--dur) var(--ease-spring),
    opacity var(--dur);
}
.pt-list {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  width: max-content;
  min-width: 100%;
}
.pt-panel {
  min-width: 0;
  padding: var(--sp-3);
  border-radius: var(--r-md);
  animation: fade-in var(--dur) var(--ease-out);
}
</style>
