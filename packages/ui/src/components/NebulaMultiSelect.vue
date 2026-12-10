<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import NIcon from './NIcon.vue'
import TagChip from './internal/TagChip.vue'
import { useI18n } from '../utils/i18n'
import { usePopoverLayer } from '../utils/popoverLayer'
import { useListbox } from '../utils/useListbox'
import { matchesText } from '../utils/textFilter'

export interface MultiSelectOption { value: string; label: string; disabled?: boolean }

const props = withDefaults(defineProps<{
  modelValue?: string[]
  options?: MultiSelectOption[]
  searchable?: boolean
  max?: number
  label: string
  placeholder?: string
  hint?: string
  error?: string
  required?: boolean
  disabled?: boolean
}>(), { modelValue: () => [], options: () => [], searchable: true })
const emit = defineEmits<{ 'update:modelValue': [v: string[]] }>()

const i18n = useI18n()
const id = useId()
const listId = `${id}-list`
const input = ref<HTMLInputElement | null>(null)
const box = ref<HTMLElement | null>(null)
const pop = ref<HTMLElement | null>(null)
const layer = usePopoverLayer(box, pop, () => box.value?.getBoundingClientRect().width || 0, { takeFocus: false, fitSide: true })
const query = ref('')
const announcement = ref('')

const visible = computed(() => (props.searchable ? props.options.filter((option) => matchesText(option.label, query.value)) : props.options))
const labelOf = (value: string): string => props.options.find((option) => option.value === value)?.label ?? value
const chosen = (value: string): boolean => props.modelValue.includes(value)
const full = computed(() => props.max !== undefined && props.modelValue.length >= props.max)
const blocked = (option: MultiSelectOption): boolean => !!option.disabled || (full.value && !chosen(option.value))
const { active, optionId, activeId, clamp, openList, handleNavKey, onFieldClick } = useListbox(id, () => visible.value.length, layer, pop, {
  input,
  disabled: () => props.disabled,
  initial: () => (visible.value.length > 0 ? 0 : -1),
  select: (index) => toggle(index),
  toggleSelector: '.ms-chev',
})
const describedBy = computed(() => (props.error || props.hint || full.value ? `${id}-note` : undefined))

watch(layer.open, (isOpen) => {
  if (isOpen) return
  query.value = ''
  active.value = -1
})

watch(visible, () => {
  clamp()
  if (layer.open.value) void layer.place()
})

function toggle(index: number): void {
  const option = visible.value[index]
  if (!option || blocked(option)) return
  if (chosen(option.value)) drop(option.value)
  else {
    announcement.value = i18n.t('nebula.multiSelect.added', { label: option.label })
    emit('update:modelValue', [...props.modelValue, option.value])
  }
  query.value = ''
  input.value?.focus()
}

function drop(value: string): void {
  announcement.value = i18n.t('nebula.multiSelect.removed', { label: labelOf(value) })
  emit('update:modelValue', props.modelValue.filter((item) => item !== value))
}

function remove(value: string): void {
  if (props.disabled) return
  drop(value)
  input.value?.focus()
}

function chipButtons(): HTMLElement[] {
  return [...(box.value?.querySelectorAll<HTMLElement>('.tag-chip-remove') ?? [])]
}

function onInput(event: Event): void {
  query.value = (event.target as HTMLInputElement).value
  active.value = -1
  void openList()
}

async function onKeydown(event: KeyboardEvent): Promise<void> {
  if (await handleNavKey(event)) return
  const field = event.target as HTMLInputElement
  const atStart = field.selectionStart === 0 && field.selectionEnd === 0
  if (event.key === 'Backspace' && atStart && props.modelValue.length > 0) {
    event.preventDefault()
    remove(props.modelValue[props.modelValue.length - 1])
  } else if (event.key === 'ArrowLeft' && atStart) {
    chipButtons().at(-1)?.focus()
  }
}

function onChipKeydown(event: KeyboardEvent, value: string): void {
  const buttons = chipButtons()
  const index = buttons.indexOf(event.target as HTMLElement)
  if (event.key === 'Delete' || event.key === 'Backspace') {
    event.preventDefault()
    remove(value)
  } else if (event.key === 'ArrowLeft' && index > 0) {
    event.preventDefault()
    buttons[index - 1].focus()
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    if (index < buttons.length - 1) buttons[index + 1].focus()
    else input.value?.focus()
  }
}

</script>

<template>
  <div class="ms" :class="{ 'is-disabled': disabled, 'is-open': layer.open.value, 'is-error': !!error }">
    <div class="n-field-head ms-head">
      <label :id="`${id}-label`" class="n-field-label ms-label" :for="id">{{ label }}<span v-if="required" aria-hidden="true"> *</span></label>
      <span v-if="max !== undefined" class="n-field-count ms-count n-num">{{ i18n.t('nebula.multiSelect.count', { n: modelValue.length, max }) }}</span>
    </div>
    <div ref="box" class="ms-field" @click="onFieldClick">
      <ul v-if="modelValue.length > 0" class="n-field-tags ms-tags">
        <TagChip
          v-for="value in modelValue"
          :key="value"
          :label="labelOf(value)"
          :remove-label="i18n.t('nebula.multiSelect.remove', { label: labelOf(value) })"
          :disabled="disabled"
          @remove="remove(value)"
          @keydown="onChipKeydown($event, value)"
        />
      </ul>
      <input
        :id="id"
        ref="input"
        class="ms-input"
        type="text"
        role="combobox"
        autocomplete="off"
        aria-autocomplete="list"
        :aria-expanded="layer.open.value"
        :aria-controls="layer.open.value ? listId : undefined"
        :aria-activedescendant="activeId"
        :aria-required="required || undefined"
        :aria-invalid="error ? true : undefined"
        :aria-describedby="describedBy"
        :value="query"
        :placeholder="modelValue.length === 0 ? placeholder : undefined"
        :readonly="!searchable"
        :disabled="disabled"
        @input="onInput"
        @keydown="onKeydown"
      />
      <NIcon name="down" :size="18" class="ms-chev" />
    </div>
    <p v-if="error" :id="`${id}-note`" class="n-field-note ms-note is-error" role="alert">
      <NIcon name="warning" :size="16" />
      <span>{{ error }}</span>
    </p>
    <p v-else-if="full" :id="`${id}-note`" class="n-field-note ms-note" role="status">{{ i18n.t('nebula.multiSelect.maxReached') }}</p>
    <p v-else-if="hint" :id="`${id}-note`" class="n-field-note ms-note">{{ hint }}</p>
    <span class="sr-only ms-live" aria-live="polite" aria-atomic="true">{{ announcement }}</span>
    <Teleport to="body">
      <div
        v-if="layer.open.value"
        :id="`${id}-pop`"
        ref="pop"
        class="glass n-popover n-popover-list ms-pop"
        :class="{ 'is-tight': layer.placement.value.tight }"
        :style="{ left: `${layer.placement.value.x}px`, top: `${layer.placement.value.y}px`, width: `${layer.placement.value.width}px`, maxHeight: `${layer.placement.value.maxHeight}px` }"
        @mousedown.prevent
      >
        <ul :id="listId" class="n-listbox ms-list" role="listbox" aria-multiselectable="true" :aria-labelledby="`${id}-label`" :hidden="visible.length === 0">
          <li
            v-for="(option, index) in visible"
            :id="optionId(index)"
            :key="option.value"
            class="n-option ms-option"
            :class="{ 'is-active': index === active, 'is-selected': chosen(option.value), 'is-off': blocked(option) }"
            role="option"
            :aria-selected="chosen(option.value)"
            :aria-disabled="blocked(option) || undefined"
            @click="toggle(index)"
          >
            <span class="n-option-text ms-text">{{ option.label }}</span>
            <NIcon v-if="chosen(option.value)" name="check" :size="16" />
          </li>
        </ul>
        <p v-if="visible.length === 0" class="n-listbox-status ms-status" role="status">{{ i18n.t('nebula.multiSelect.empty') }}</p>
      </div>
    </Teleport>
  </div>
</template>

<style src="../styles/field-listbox.css"></style>

<style scoped>
.ms { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.ms-field { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); min-height: var(--h-control); padding: var(--sp-1) var(--sp-3) var(--sp-1) var(--sp-4); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--inset), var(--ring-primary); cursor: text; }
.ms-field:has(.ms-input:focus-visible), .ms-field:has(.tag-chip-remove:focus-visible) { outline: var(--focus-w) solid var(--focus); outline-offset: var(--focus-off); }
.ms.is-error .ms-field { box-shadow: var(--inset), var(--ring-error); }
.ms-input { flex: 1; min-width: 6rem; height: calc(var(--h-control) - var(--sp-2)); border: 0; outline: 0; background: transparent; font-size: var(--fs-md); color: var(--text); appearance: none; }
.ms-input::placeholder { color: var(--text-2); }
.ms-input:disabled { cursor: not-allowed; }
.ms-chev { flex: none; margin-left: auto; color: var(--text-2); transition: transform var(--dur); }
.ms.is-open .ms-chev { transform: rotate(180deg); }
.ms.is-disabled .ms-label, .ms.is-disabled .ms-count { color: var(--text-3); }
.ms.is-disabled .ms-field { cursor: not-allowed; box-shadow: var(--inset); }
.ms.is-disabled .ms-chev { opacity: var(--op-disabled); }
.ms.is-disabled .ms-input { opacity: var(--op-disabled); }
</style>
