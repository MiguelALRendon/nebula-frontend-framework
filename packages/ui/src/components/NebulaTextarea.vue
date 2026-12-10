<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import NIcon from './NIcon.vue'
import { useI18n } from '../utils/i18n'
import { clipText, limitLevel, normalizeLimit } from '../utils/textLimit'

const props = withDefaults(defineProps<{
  label: string
  modelValue?: string
  maxlength?: number
  showCounter?: boolean
  autosize?: boolean
  minRows?: number
  maxRows?: number
  disabled?: boolean
  error?: string
  hint?: string
}>(), { modelValue: '', showCounter: true, autosize: true, minRows: 3 })
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const i18n = useI18n()
const inputId = useId()
const describeId = useId()
const area = ref<HTMLTextAreaElement | null>(null)
let observer: MutationObserver | undefined

const limit = computed(() => normalizeLimit(props.maxlength))
const shown = computed(() => clipText(props.modelValue, props.maxlength))
const level = computed(() => limitLevel(shown.value.length, props.maxlength))
const counterText = computed(() => i18n.t('nebula.textarea.counter', { n: shown.value.length, max: limit.value ?? 0 }))
const levelText = computed(() => (level.value === 'normal' ? '' : i18n.t(level.value === 'warning' ? 'nebula.textarea.nearLimit' : 'nebula.textarea.atLimit')))
const showCount = computed(() => props.showCounter && limit.value !== undefined)
const describedBy = computed(() => (props.error || props.hint || showCount.value ? describeId : undefined))

function resize(): void {
  const element = area.value
  if (!element || !props.autosize) return
  element.style.height = 'auto'
  const style = getComputedStyle(element)
  const line = parseFloat(style.lineHeight)
  const padding = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0)
  const ceiling = props.maxRows !== undefined && Number.isFinite(line) ? line * props.maxRows + padding : Number.POSITIVE_INFINITY
  element.style.height = `${Math.min(element.scrollHeight, ceiling)}px`
  element.style.overflowY = element.scrollHeight > ceiling ? 'auto' : 'hidden'
}

function onInput(event: Event): void {
  const element = event.target as HTMLTextAreaElement
  const clipped = clipText(element.value, props.maxlength)
  if (clipped !== element.value) element.value = clipped
  emit('update:modelValue', clipped)
  resize()
}

watch(
  () => props.modelValue,
  (value) => {
    const clipped = clipText(value, props.maxlength)
    if (clipped !== value) emit('update:modelValue', clipped)
    void nextTick(resize)
  },
  { immediate: true },
)

onMounted(() => {
  resize()
  observer = new MutationObserver(resize)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-density'] })
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="ta" :class="{ 'is-disabled': disabled, 'is-error': !!error }">
    <label :for="inputId" class="ta-label">{{ label }}</label>
    <div class="ta-field">
      <textarea
        :id="inputId"
        ref="area"
        class="ta-input"
        :rows="minRows"
        :value="shown"
        :maxlength="limit"
        :disabled="disabled"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="describedBy"
        @input="onInput"
      />
    </div>
    <div v-if="error || hint || showCount" :id="describeId" class="ta-foot">
      <p v-if="error" class="ta-msg" role="alert"><NIcon name="error" :size="16" />{{ error }}</p>
      <p v-else-if="hint" class="ta-hint">{{ hint }}</p>
      <span v-if="showCount" class="ta-count n-num" :class="`is-${level}`">{{ counterText }}</span>
    </div>
    <p class="ta-limit" :class="`is-${level}`" aria-live="polite">
      <template v-if="levelText"><NIcon :name="level === 'warning' ? 'warning' : 'error'" :size="16" />{{ levelText }}</template>
    </p>
  </div>
</template>

<style scoped>
.ta { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.ta-label { padding-left: var(--sp-4); font-size: var(--fs-sm); font-weight: var(--fw-strong); color: var(--text-2); }
.ta-field { padding: var(--sp-3) var(--sp-4); border-radius: var(--r-md); background: var(--surface); box-shadow: var(--inset), var(--ring-primary); }
.ta-field:has(.ta-input:focus-visible) { outline: var(--focus-w) solid var(--focus); outline-offset: var(--focus-off); }
.ta-input { display: block; width: 100%; resize: none; border: 0; outline: 0; background: transparent; font-family: inherit; font-size: var(--fs-md); line-height: var(--lh-ui); color: var(--text); }
.ta-input:disabled { cursor: not-allowed; }
.ta-foot { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--sp-3); padding: 0 var(--sp-4); font-size: var(--fs-xs); color: var(--text-2); }
.ta-msg, .ta-hint { display: flex; align-items: center; gap: var(--sp-2); }
.ta-msg { color: var(--error-fg); font-weight: var(--fw-medium); }
.ta-msg .n-icon { color: var(--error-ic); }
.ta-count { margin-left: auto; white-space: nowrap; }
.ta-count.is-warning { color: var(--warning-fg); font-weight: var(--fw-medium); }
.ta-count.is-error { color: var(--error-fg); font-weight: var(--fw-medium); }
.ta-limit { display: flex; align-items: center; gap: var(--sp-2); padding: 0 var(--sp-4); font-size: var(--fs-xs); font-weight: var(--fw-medium); }
.ta-limit:empty { display: none; }
.ta-limit.is-warning { color: var(--warning-fg); }
.ta-limit.is-warning .n-icon { color: var(--warning-ic); }
.ta-limit.is-error { color: var(--error-fg); }
.ta-limit.is-error .n-icon { color: var(--error-ic); }
.ta.is-error .ta-field { box-shadow: var(--inset), var(--ring-error); }
.ta.is-disabled .ta-label { color: var(--text-3); }
.ta.is-disabled .ta-field { opacity: var(--op-disabled); cursor: not-allowed; }
</style>
