<script lang="ts">
import type { ShellCrumb } from '../utils/shell/nav'

export type BreadcrumbItem = ShellCrumb
</script>

<script setup lang="ts">
import { computed, ref } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'
import { isPlainClick } from '../utils/pointer'
import { isWebHref } from '../utils/url'
import { useAnchoredMenu } from '../utils/useAnchoredMenu'
import { BP, useMedia } from '../utils/useMedia'

const props = withDefaults(
  defineProps<{
    items: BreadcrumbItem[]
    current?: string
    navigate?: (item: BreadcrumbItem) => void
    label?: string
    interactive?: boolean
    collapse?: boolean
  }>(),
  { current: undefined, navigate: undefined, label: undefined, collapse: true },
)
const emit = defineEmits<{ 'item-click': [item: BreadcrumbItem, index: number, event: MouseEvent] }>()

interface Entry {
  item?: BreadcrumbItem
  index: number
}

const i18n = useI18n()
const narrow = useMedia(BP.mobile)
const root = ref<HTMLElement | null>(null)
const expander = () => root.value?.querySelector<HTMLElement>('.bc-more')
const { open, press } = useAnchoredMenu(expander, () => ({ items: hiddenItems() }))

const entries = computed<Entry[]>(() => [...props.items.map((item, index) => ({ item, index })), ...(props.current ? [{ index: props.items.length }] : [])])
const collapsed = computed(() => props.collapse && narrow.value && entries.value.length > 2)
const shown = computed(() => (collapsed.value ? [entries.value[0], { index: -1 }, entries.value[entries.value.length - 1]] : entries.value))

const linked = (item: BreadcrumbItem) => isWebHref(item.href) || (props.interactive && !!(item.id || item.href))
const assign = (item: BreadcrumbItem) => window.location.assign(item.href!)

function pick(item: BreadcrumbItem, index: number, event: MouseEvent): void {
  const web = isWebHref(item.href)
  if (!web) event.preventDefault()
  emit('item-click', item, index, event)
  if (!web || !props.navigate || event.defaultPrevented || !isPlainClick(event)) return
  event.preventDefault()
  props.navigate(item)
}

function choose(item: BreadcrumbItem, index: number): void {
  const event = new MouseEvent('click', { cancelable: true })
  emit('item-click', item, index, event)
  if (!event.defaultPrevented && isWebHref(item.href)) (props.navigate ?? assign)(item)
}

function hiddenItems() {
  const hidden = props.items.slice(1, props.current ? undefined : -1)
  return hidden.map((item, at) => ({ label: item.label, disabled: !linked(item), action: () => choose(item, at + 1) }))
}
</script>

<template>
  <nav v-if="entries.length" ref="root" class="n-breadcrumb" :aria-label="props.label ?? i18n.t('nebula.nebulabreadcrumb.label')">
    <ol>
      <li v-for="entry in shown" :key="entry.index">
        <template v-if="entry.index < 0">
          <NebulaButton
            class="bc-more"
            icon="more"
            variant="bordered"
            size="sm"
            :label="i18n.t('nebula.nebulabreadcrumb.expand')"
            aria-haspopup="menu"
            :aria-expanded="open"
            @click="press"
          />
        </template>
        <span v-else-if="!entry.item" class="bc-current" aria-current="page">{{ props.current }}</span>
        <a
          v-else-if="linked(entry.item)"
          class="bc-link"
          :href="isWebHref(entry.item.href) ? entry.item.href : '#'"
          @click="pick(entry.item, entry.index, $event)"
        >
          {{ entry.item.label }}
        </a>
        <span v-else class="bc-text">{{ entry.item.label }}</span>
        <NebulaIcon v-if="entry.index < 0 || entry.item" name="right" :size="12" :stroke="3" />
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.n-breadcrumb {
  min-width: 0;
}
.n-breadcrumb ol {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-1);
  font-size: var(--fs-xs);
  font-weight: var(--fw-medium);
  color: var(--text-3);
}
.n-breadcrumb li {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: var(--sp-1);
}
.bc-link,
.bc-text,
.bc-current {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--tap);
  min-height: var(--tap);
  border-radius: var(--r-pill);
  overflow-wrap: anywhere;
}
.bc-link {
  color: var(--link-strong);
  text-decoration: none;
}
.bc-link:hover {
  text-decoration: underline;
}
.bc-link:active {
  box-shadow: var(--inset);
}
.bc-current {
  color: var(--text);
  font-weight: var(--fw-bold);
}
</style>
