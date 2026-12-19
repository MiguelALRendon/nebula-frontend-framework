<script setup lang="ts">
import { computed, nextTick, onMounted, onScopeDispose, onUpdated, ref, useId, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import { useI18n } from '../utils/i18n'
import { useLayer } from '../utils/layers'
import { tabStops } from '../utils/trapTab'
import { useDismiss } from '../utils/useDismiss'
import { useFloating, type FloatingPlacement } from '../utils/useFloating'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{ modelValue: boolean; placement?: FloatingPlacement; offset?: number; anchor?: HTMLElement | null; dismissible?: boolean }>(),
  { placement: 'bottom', offset: 8, dismissible: true },
)
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

const i18n = useI18n()
const id = useId()
const host = ref<HTMLElement | null>(null)
const surface = ref<HTMLElement | null>(null)
const anchorElement = computed(() => host.value ?? props.anchor ?? null)

let opener: HTMLElement | null = null
let pressedOutside = false
let described: HTMLElement | null = null

const layer = useLayer(
  computed(() => props.modelValue),
  {
    get onEscape() {
      return props.dismissible ? dismiss : undefined
    },
    restoreFocus: false,
  },
)
const floating = useFloating(anchorElement, surface, {
  get placement() {
    return props.placement
  },
  get offset() {
    return props.offset
  },
  onAnchorGone: anchorGone,
})
useDismiss(surface, dismissOutside, { isTop: layer.isTop, ignore: anchorElement })

const trigger = (): HTMLElement | null => (host.value ? (tabStops(host.value)[0] ?? (host.value.firstElementChild as HTMLElement | null)) : null)

function anchorGone(): void {
  if (props.dismissible && props.modelValue) emit('update:modelValue', false)
}

function clearDescription(element: HTMLElement): void {
  element.removeAttribute('aria-expanded')
  element.removeAttribute('aria-controls')
}

function giveBack(): void {
  const target = trigger() ?? opener
  target?.focus()
}

function toggle(): void {
  emit('update:modelValue', !props.modelValue)
}

function dismiss(): void {
  giveBack()
  emit('update:modelValue', false)
}

function dismissOutside(): void {
  if (!props.dismissible) return
  pressedOutside = true
  emit('update:modelValue', false)
}

function leaves(event: KeyboardEvent): boolean {
  const stops = tabStops(surface.value!)
  const focused = document.activeElement
  if (event.shiftKey) return focused === surface.value || focused === stops[0]
  return focused === (stops[stops.length - 1] ?? surface.value)
}

function onTab(event: KeyboardEvent): void {
  if (event.key !== 'Tab' || !leaves(event)) return
  if (event.shiftKey) event.preventDefault()
  giveBack()
  if (props.dismissible) emit('update:modelValue', false)
}

function describeTrigger(): void {
  const element = trigger() ?? (props.dismissible ? props.anchor : null) ?? null
  if (described && described !== element) clearDescription(described)
  described = element
  if (!element) return
  element.setAttribute('aria-expanded', String(props.modelValue))
  if (props.modelValue) element.setAttribute('aria-controls', id)
  else element.removeAttribute('aria-controls')
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      opener = document.activeElement as HTMLElement | null
      pressedOutside = false
    } else if (!pressedOutside && surface.value?.contains(document.activeElement)) giveBack()
  },
  { immediate: true, flush: 'sync' },
)

watch(
  () => props.modelValue,
  async (open) => {
    describeTrigger()
    if (!open) return
    await nextTick()
    surface.value?.focus({ preventScroll: true })
  },
  { flush: 'post' },
)

watch(() => [props.placement, props.offset], floating.update, { flush: 'post' })
watch(() => props.anchor, describeTrigger, { flush: 'post' })

const growth = new ResizeObserver(() => floating.update())
watch(
  surface,
  (element) => {
    growth.disconnect()
    if (element) growth.observe(element)
  },
  { flush: 'post' },
)
onScopeDispose(() => {
  growth.disconnect()
  if (described && described !== trigger()) clearDescription(described)
})
onMounted(describeTrigger)
onUpdated(describeTrigger)

const position = computed(() => ({ left: `${floating.x.value}px`, top: `${floating.y.value}px`, zIndex: layer.zIndex(1) }))
</script>

<template>
  <span v-if="$slots.trigger" ref="host" class="popover-host"><slot name="trigger" :open="modelValue" :toggle="toggle" /></span>
  <Teleport to="body">
    <Transition name="pop" appear>
      <div
        v-if="modelValue"
        :id="id"
        ref="surface"
        :aria-label="i18n.t('nebula.popover.label')"
        v-bind="$attrs"
        class="glass popover"
        :class="`at-${floating.placement.value}`"
        role="dialog"
        tabindex="-1"
        :style="position"
        @keydown="onTab"
      >
        <NebulaButton
          v-if="dismissible"
          class="popover-close"
          icon="close"
          variant="bordered"
          size="sm"
          :label="i18n.t('nebula.popover.close')"
          @click="dismiss"
        />
        <div class="popover-body"><slot /></div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.popover-host {
  display: inline-block;
  max-width: 100%;
}
.popover {
  position: fixed;
  display: flex;
  flex-direction: row-reverse;
  align-items: flex-start;
  gap: var(--sp-3);
  width: max-content;
  max-width: min(var(--window-w-sm), 100vw - var(--sp-6));
  max-height: calc(100vh - var(--sp-6));
  overflow-y: auto;
  overflow-wrap: anywhere;
  padding: var(--sp-4);
  border-radius: var(--r-md);
  background: var(--glass-bg-strong);
  color: var(--text);
}
.popover-close {
  flex: none;
}
.popover-body {
  flex: 1;
  min-width: 0;
}
.at-bottom {
  transform-origin: top center;
}
.at-top {
  transform-origin: bottom center;
}
.at-left {
  transform-origin: center right;
}
.at-right {
  transform-origin: center left;
}
</style>
