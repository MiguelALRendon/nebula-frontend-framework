<script setup lang="ts">
import { inject, onBeforeUnmount, onMounted, onUpdated, ref, toRaw, watch } from 'vue'
import { NEBULA_MENU, menuStore, type MenuItem } from '../stores/menu'
import { createCtxDirective, type CtxSpec } from '../utils/ctx'
import { tabStops } from '../utils/trapTab'

const props = defineProps<{ items: MenuItem[] | (() => CtxSpec); title?: string; disabled?: boolean }>()
const emit = defineEmits<{ open: []; close: [] }>()

const { menu, openMenu, closeMenu } = inject(NEBULA_MENU, menuStore)
const area = ref<HTMLElement | null>(null)
const bare = ref(true)
let shown: MenuItem[] | undefined

const vArea = createCtxDirective((items, x, y, options) => {
  openMenu(items, x, y, options)
  shown = toRaw(items)
  emit('open')
})

function spec(): CtxSpec {
  if (props.disabled) return []
  const source = typeof props.items === 'function' ? props.items() : props.items
  const resolved = Array.isArray(source) ? { items: source } : source
  return { items: resolved.items, title: props.title ?? resolved.title }
}

watch(
  () => menu.open && toRaw(menu.items),
  (current) => {
    if (!shown || current === shown) return
    shown = undefined
    emit('close')
  },
)

onBeforeUnmount(() => {
  if (shown && menu.open && toRaw(menu.items) === shown) closeMenu()
})

function inspect(): void {
  bare.value = !tabStops(area.value!).length
}
onMounted(inspect)
onUpdated(inspect)
</script>

<template>
  <div ref="area" v-area="spec" class="context-area" :tabindex="!disabled && bare ? 0 : undefined">
    <slot />
  </div>
</template>
