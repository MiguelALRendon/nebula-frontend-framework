<script lang="ts">
export interface NebulaFormActionsProps {
  dirty?: boolean
  saving?: boolean
  disabled?: boolean
}
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'
import { reserveScrollPadding } from '../utils/scrollPadding'

defineProps<NebulaFormActionsProps>()
const emit = defineEmits<{ save: []; cancel: [] }>()
const i18n = useI18n()
const bar = useTemplateRef<HTMLElement>('bar')
const barHeight = ref<string>()
const reservation = shallowRef<ReturnType<typeof reserveScrollPadding>>()
const raised = computed(() => `${reservation.value?.below() ?? 0}px`)
let observer: ResizeObserver | undefined

function scrollersOf(element: HTMLElement): HTMLElement[] {
  const found = [document.documentElement]
  for (let node = element.parentElement; node && node !== document.documentElement; node = node.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) found.push(node)
  }
  return found
}

function scrollableOf(element: HTMLElement): HTMLElement {
  for (let node = element.parentElement; node && node !== document.documentElement; node = node.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight) return node
  }
  return document.documentElement
}

function keepClear(event: FocusEvent) {
  const target = event.target
  if (!(target instanceof HTMLElement) || !bar.value || bar.value.contains(target)) return
  requestAnimationFrame(() => {
    if (!bar.value) return
    const barBox = bar.value.getBoundingClientRect()
    const box = target.getBoundingClientRect()
    const hidden = box.bottom - barBox.top
    const beside = box.right <= barBox.left || box.left >= barBox.right
    if (hidden <= 0 || box.top >= barBox.bottom || beside) return
    scrollableOf(target).scrollTop += Math.ceil(hidden)
  })
}

onMounted(() => {
  document.addEventListener('focusin', keepClear)
  reservation.value = reserveScrollPadding(scrollersOf(bar.value!))
  observer = new ResizeObserver(() => {
    barHeight.value = `${bar.value!.offsetHeight}px`
    reservation.value!.update(bar.value!.offsetHeight)
  })
  observer.observe(bar.value!)
})
onBeforeUnmount(() => {
  document.removeEventListener('focusin', keepClear)
  observer?.disconnect()
  reservation.value?.release()
})
</script>

<template>
  <div class="n-form-actions">
    <div class="fa-space" aria-hidden="true" :style="{ height: barHeight }" />
    <div ref="bar" class="glass fa-bar" role="group" :aria-label="i18n.t('nebula.formActions.label')" :style="{ '--fa-raise': raised }">
      <p class="fa-notice" role="status">
        <template v-if="dirty"
          ><NebulaIcon name="info" :size="16" /><span>{{ i18n.t('nebula.formActions.dirty') }}</span></template
        >
      </p>
      <div class="fa-actions slot-buttons">
        <slot name="extra" />
        <NebulaButton class="fa-save" size="sm" :disabled="!dirty || saving || disabled" @click="emit('save')">
          {{ i18n.t('nebula.formActions.save') }}
        </NebulaButton>
        <NebulaButton class="fa-cancel" size="sm" variant="bordered" :disabled="saving || disabled" @click="emit('cancel')">
          {{ i18n.t('nebula.formActions.cancel') }}
        </NebulaButton>
      </div>
    </div>
  </div>
</template>

<style scoped src="../styles/slot-buttons.css"></style>

<style scoped>
.fa-space {
  min-height: var(--h-row);
}
.fa-bar {
  position: fixed;
  z-index: var(--z-form-actions);
  right: var(--shell-content-right, 0px);
  bottom: calc(var(--shell-content-bottom, 0px) + var(--fa-raise, 0px));
  left: var(--shell-content-left, 0px);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2) var(--sp-3);
  min-height: var(--h-row);
  padding: var(--sp-1) var(--sp-4);
  border-radius: var(--r-md) var(--r-md) 0 0;
  color: var(--text);
}
.fa-notice {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  margin: 0;
  font-size: var(--fs-sm);
}
.fa-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--sp-3);
  margin-left: auto;
}
</style>
