<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useId, watch } from 'vue'
import NIcon from './NIcon.vue'
import NLoader from './NLoader.vue'
import { useI18n } from '../utils/i18n'
import { usePopoverLayer } from '../utils/popoverLayer'
import { useListbox } from '../utils/useListbox'
import { matchesText, normalizeText } from '../utils/textFilter'

export interface ComboboxOption { value: string; label: string; hint?: string }

const LOAD_MORE_THRESHOLD_PX = 24

const props = withDefaults(defineProps<{
  modelValue?: string | null
  options?: ComboboxOption[]
  loading?: boolean
  error?: string
  hasMore?: boolean
  search?: boolean
  creatable?: boolean
  debounceMs?: number
  minChars?: number
  selectedLabel?: string
  label: string
  placeholder?: string
  hint?: string
  required?: boolean
  disabled?: boolean
}>(), { modelValue: null, options: () => [], search: true, creatable: true, debounceMs: 250, minChars: 0 })
const emit = defineEmits<{ 'update:modelValue': [v: string | null]; search: [query: string]; 'load-more': []; create: [query: string] }>()

const i18n = useI18n()
const id = useId()
const listId = `${id}-list`
const input = ref<HTMLInputElement | null>(null)
const box = ref<HTMLElement | null>(null)
const pop = ref<HTMLElement | null>(null)
const list = ref<HTMLElement | null>(null)
const layer = usePopoverLayer(box, pop, () => box.value?.getBoundingClientRect().width || 0, { takeFocus: false, fitSide: true })
const text = ref('')
const query = ref('')
const picked = ref<{ value: string; label: string } | null>(null)
let timer: ReturnType<typeof setTimeout> | undefined
let asked = false
let filledAt = -1

const visible = computed(() => (props.search ? props.options : props.options.filter((option) => matchesText(option.label, query.value))))
const typed = computed(() => query.value.trim())
const offersCreate = computed(() => props.creatable && typed.value !== '' && !props.options.some((option) => normalizeText(option.label.trim()) === normalizeText(typed.value)))
const total = computed(() => visible.value.length + (offersCreate.value ? 1 : 0))
const selectedText = computed(() => {
  if (props.modelValue === null) return ''
  const found = props.options.find((option) => option.value === props.modelValue)
  if (found) return found.label
  if (picked.value?.value === props.modelValue) return picked.value.label
  return props.selectedLabel ?? ''
})
const { active, optionId, activeId, clamp, openList, handleNavKey, onFieldClick } = useListbox(id, () => total.value, layer, pop, {
  input,
  disabled: () => props.disabled,
  initial: () => {
    const index = visible.value.findIndex((option) => option.value === props.modelValue)
    return index >= 0 ? index : total.value > 0 ? 0 : -1
  },
  select: (index) => pick(index),
  onReveal: (index) => {
    if (index === visible.value.length - 1) askMore()
  },
  keepSelector: '.cb-clear',
  toggleSelector: '.cb-chev',
})
const showEmpty = computed(() => !props.loading && !props.error && total.value === 0)
const clearable = computed(() => !props.disabled && (props.modelValue !== null || text.value !== ''))

watch(selectedText, (value) => {
  if (!layer.open.value) text.value = value
}, { immediate: true })

watch(layer.open, (isOpen) => {
  if (isOpen) return
  filledAt = -1
  cancel()
  query.value = ''
  text.value = selectedText.value
  active.value = -1
})

watch([() => props.options, () => props.loading], () => {
  asked = false
  clamp()
})

watch([total, () => props.loading, () => props.error], () => {
  if (layer.open.value) void layer.place()
})

watch([layer.placement, () => props.options, () => props.loading, () => props.hasMore], fillList, { flush: 'post' })

function cancel(): void {
  clearTimeout(timer)
  timer = undefined
}

function schedule(): void {
  cancel()
  if (!props.search || query.value.length < props.minChars) return
  const value = query.value
  timer = setTimeout(() => {
    timer = undefined
    emit('search', value)
  }, props.debounceMs)
}

function onInput(event: Event): void {
  text.value = (event.target as HTMLInputElement).value
  query.value = text.value
  active.value = -1
  filledAt = -1
  void openList()
  schedule()
}

function pick(index: number): void {
  if (index === visible.value.length && offersCreate.value) {
    emit('create', typed.value)
    layer.hide(false)
    input.value?.focus()
    return
  }
  const option = visible.value[index]
  if (!option) return
  picked.value = { value: option.value, label: option.label }
  if (option.value !== props.modelValue) emit('update:modelValue', option.value)
  layer.hide(false)
  text.value = option.label
  input.value?.focus()
}

function clear(): void {
  cancel()
  picked.value = null
  query.value = ''
  text.value = ''
  filledAt = -1
  if (props.modelValue !== null) emit('update:modelValue', null)
  if (props.search && props.minChars === 0) emit('search', '')
  input.value?.focus()
}

function askMore(): void {
  if (!props.hasMore || props.loading || asked) return
  asked = true
  emit('load-more')
}

function fillList(): void {
  const element = list.value
  if (!layer.open.value || !element || !props.hasMore || props.loading || props.error || asked || props.options.length <= filledAt) return
  const short = props.options.length === 0 || (element.clientHeight > 0 && element.scrollHeight <= element.clientHeight)
  if (!short) return
  filledAt = props.options.length
  askMore()
}

function onKeydown(event: KeyboardEvent): void {
  void handleNavKey(event)
}

function onScroll(): void {
  const element = list.value
  if (element && element.scrollHeight - element.scrollTop - element.clientHeight <= LOAD_MORE_THRESHOLD_PX) askMore()
}

onBeforeUnmount(cancel)
</script>

<template>
  <div class="cb" :class="{ 'is-disabled': disabled, 'is-open': layer.open.value, 'is-error': !!error }">
    <label :id="`${id}-label`" class="n-field-label cb-label" :for="id">{{ label }}<span v-if="required" aria-hidden="true"> *</span></label>
    <div ref="box" class="cb-field" @click="onFieldClick">
      <NIcon name="search" :size="18" class="cb-lead" />
      <input
        :id="id"
        ref="input"
        class="cb-input"
        type="text"
        role="combobox"
        autocomplete="off"
        aria-autocomplete="list"
        :aria-expanded="layer.open.value"
        :aria-controls="layer.open.value ? listId : undefined"
        :aria-activedescendant="activeId"
        :aria-required="required || undefined"
        :aria-invalid="error ? true : undefined"
        :aria-describedby="hint || (error && !layer.open.value) ? `${id}-note` : undefined"
        :value="text"
        :placeholder="placeholder"
        :disabled="disabled"
        @input="onInput"
        @keydown="onKeydown"
      />
      <button v-if="clearable" class="cb-clear" type="button" :aria-label="i18n.t('nebula.combobox.clear')" @click="clear">
        <NIcon name="close" :size="16" />
      </button>
      <NIcon name="down" :size="18" class="cb-chev" />
    </div>
    <p v-if="error && !layer.open.value" :id="`${id}-note`" class="n-field-note cb-note is-error" role="alert">
      <NIcon name="warning" :size="16" />
      <span>{{ i18n.t('nebula.combobox.error', { message: error }) }}</span>
    </p>
    <p v-else-if="hint" :id="`${id}-note`" class="n-field-note cb-note">{{ hint }}</p>
    <Teleport to="body">
      <div
        v-if="layer.open.value"
        :id="`${id}-pop`"
        ref="pop"
        class="glass n-popover n-popover-list cb-pop"
        :class="{ 'is-tight': layer.placement.value.tight }"
        :style="{ left: `${layer.placement.value.x}px`, top: `${layer.placement.value.y}px`, width: `${layer.placement.value.width}px`, maxHeight: `${layer.placement.value.maxHeight}px` }"
        @mousedown.prevent
      >
        <ul :id="listId" ref="list" class="n-listbox cb-list" role="listbox" :aria-labelledby="`${id}-label`" :aria-busy="loading ? 'true' : undefined" :hidden="total === 0" @scroll="onScroll">
          <li
            v-for="(option, index) in visible"
            :id="optionId(index)"
            :key="option.value"
            class="n-option cb-option"
            :class="{ 'is-active': index === active, 'is-selected': option.value === modelValue }"
            role="option"
            :aria-selected="option.value === modelValue"
            @click="pick(index)"
          >
            <span class="n-option-text cb-text">{{ option.label }}</span>
            <span v-if="option.hint" class="cb-hint">{{ option.hint }}</span>
            <NIcon v-if="option.value === modelValue" name="check" :size="16" />
          </li>
          <li
            v-if="offersCreate"
            :id="optionId(visible.length)"
            class="n-option cb-option cb-create"
            :class="{ 'is-active': visible.length === active }"
            role="option"
            aria-selected="false"
            @click="pick(visible.length)"
          >
            <NIcon name="plus" :size="16" />
            <span class="n-option-text cb-text">{{ i18n.t('nebula.combobox.create', { text: typed }) }}</span>
          </li>
        </ul>
        <p v-if="loading" class="n-listbox-status cb-status is-info" role="status">
          <NLoader :size="20" :label="i18n.t('nebula.combobox.loading')" />
          <span>{{ i18n.t('nebula.combobox.loading') }}</span>
        </p>
        <p v-if="error" class="n-listbox-status cb-status is-error" role="alert">
          <NIcon name="warning" :size="16" />
          <span>{{ i18n.t('nebula.combobox.error', { message: error }) }}</span>
        </p>
        <p v-if="showEmpty" class="n-listbox-status cb-status" role="status">{{ i18n.t('nebula.combobox.empty') }}</p>
      </div>
    </Teleport>
  </div>
</template>

<style src="../styles/field-listbox.css"></style>

<style scoped>
.cb { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.cb-field { display: flex; align-items: center; gap: var(--sp-2); min-height: var(--h-control); padding: 0 var(--sp-2) 0 var(--sp-4); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--inset), var(--ring-primary); cursor: text; }
.cb-field:has(.cb-input:focus-visible) { outline: var(--focus-w) solid var(--focus); outline-offset: var(--focus-off); }
.cb.is-error .cb-field { box-shadow: var(--inset), var(--ring-error); }
.cb-lead { flex: none; color: var(--text-2); }
.cb-chev { flex: none; margin-right: var(--sp-2); color: var(--text-2); transition: transform var(--dur); }
.cb.is-open .cb-chev { transform: rotate(180deg); }
.cb-input { flex: 1; min-width: 0; height: calc(var(--h-control) - var(--sp-1)); border: 0; outline: 0; background: transparent; font-size: var(--fs-md); color: var(--text); appearance: none; }
.cb-input::placeholder { color: var(--text-2); }
.cb-input:disabled { cursor: not-allowed; }
.cb-clear { flex: none; display: inline-grid; place-items: center; min-width: var(--tap); min-height: var(--tap); width: calc(var(--h-control) - var(--sp-2)); height: calc(var(--h-control) - var(--sp-2)); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--elev-2), var(--ring-primary); color: var(--text); transition: box-shadow var(--dur), transform var(--dur-spring) var(--ease-spring); }
.cb-clear:hover { box-shadow: var(--elev-2-hover), var(--ring-primary); }
.cb-clear:active { box-shadow: var(--inset), var(--ring-primary); transform: scale(var(--press-scale)); }
.cb.is-disabled .cb-label { color: var(--text-3); }
.cb.is-disabled .cb-field { opacity: var(--op-disabled); cursor: not-allowed; }
.cb-hint { font-size: var(--fs-sm); color: var(--text-2); }
.cb-create { color: var(--link-strong); }
.cb-status.is-info { color: var(--info-fg); }
.cb-status.is-error { color: var(--error-fg); }
.cb-status.is-error .n-icon { color: var(--error-ic); }
</style>
