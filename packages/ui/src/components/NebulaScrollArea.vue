<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

const props = withDefaults(defineProps<{ axis?: 'y' | 'x' | 'both'; maxHeight?: string; label: string }>(), { axis: 'y' })
const emit = defineEmits<{ scroll: [event: Event] }>()

const EDGE_TOLERANCE = 1
const scroller = ref<HTMLElement | null>(null)
const content = ref<HTMLElement | null>(null)
const edges = reactive({ top: false, bottom: false, left: false, right: false })
let observer: ResizeObserver | undefined

const direction = computed(() => (props.axis === 'x' || props.axis === 'both' ? props.axis : 'y'))
const named = computed(() => typeof props.label === 'string' && props.label.trim() !== '')
const vertical = computed(() => direction.value !== 'x')
const horizontal = computed(() => direction.value !== 'y')
const style = computed(() => (typeof props.maxHeight === 'string' && props.maxHeight.trim() !== '' ? { maxHeight: props.maxHeight } : undefined))

function measure() {
  const element = scroller.value
  if (!element) return
  edges.top = vertical.value && element.scrollTop > EDGE_TOLERANCE
  edges.bottom = vertical.value && element.scrollTop + element.clientHeight < element.scrollHeight - EDGE_TOLERANCE
  edges.left = horizontal.value && element.scrollLeft > EDGE_TOLERANCE
  edges.right = horizontal.value && element.scrollLeft + element.clientWidth < element.scrollWidth - EDGE_TOLERANCE
}

function onScroll(event: Event) {
  measure()
  emit('scroll', event)
}

if (!named.value) console.warn('NebulaScrollArea necesita una etiqueta (label) para nombrar su región.')

onMounted(async () => {
  await nextTick()
  measure()
  if (typeof ResizeObserver !== 'function') return
  observer = new ResizeObserver(measure)
  if (scroller.value) observer.observe(scroller.value)
  if (content.value) observer.observe(content.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="scroll-area">
    <div
      ref="scroller"
      class="scroller"
      :class="`axis-${direction}`"
      :style="style"
      :role="named ? 'region' : undefined"
      tabindex="0"
      :aria-label="named ? label : undefined"
      @scroll="onScroll"
    >
      <div ref="content" class="content"><slot /></div>
    </div>
    <span class="shadow top" :class="{ on: edges.top }" aria-hidden="true"></span>
    <span class="shadow bottom" :class="{ on: edges.bottom }" aria-hidden="true"></span>
    <span class="shadow left" :class="{ on: edges.left }" aria-hidden="true"></span>
    <span class="shadow right" :class="{ on: edges.right }" aria-hidden="true"></span>
  </div>
</template>

<style scoped>
.scroll-area {
  position: relative;
  min-width: 0;
}
.scroller {
  scrollbar-width: thin;
  scrollbar-color: var(--sh-def) transparent;
}
.axis-y {
  overflow-x: hidden;
  overflow-y: auto;
}
.axis-x {
  overflow-x: auto;
  overflow-y: hidden;
}
.axis-both {
  overflow: auto;
}
.content {
  padding: var(--sp-2);
}
.axis-x .content,
.axis-both .content {
  width: max-content;
  min-width: calc(100% - var(--sp-4));
}
.shadow {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--dur-fast) var(--ease-out);
}
.shadow.on {
  opacity: 1;
}
.top,
.bottom {
  inset-inline: 0;
  height: var(--sp-4);
}
.top {
  top: 0;
  background: linear-gradient(to bottom, var(--sh), transparent);
}
.bottom {
  bottom: 0;
  background: linear-gradient(to top, var(--sh), transparent);
}
.left,
.right {
  inset-block: 0;
  width: var(--sp-4);
}
.left {
  left: 0;
  background: linear-gradient(to right, var(--sh), transparent);
}
.right {
  right: 0;
  background: linear-gradient(to left, var(--sh), transparent);
}
</style>
