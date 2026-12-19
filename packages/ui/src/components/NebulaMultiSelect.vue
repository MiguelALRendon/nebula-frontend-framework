<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import FieldShell from './internal/FieldShell.vue'
import NebulaIcon from './NebulaIcon.vue'
import TagChip from './internal/TagChip.vue'
import { useI18n } from '../utils/i18n'
import { usePopoverLayer } from '../utils/popoverLayer'
import { useListbox } from '../utils/useListbox'
import { matchesText } from '../utils/textFilter'

export interface MultiSelectOption {
  value: string
  label: string
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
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
  }>(),
  { modelValue: () => [], options: () => [], searchable: true },
)
const emit = defineEmits<{ 'update:modelValue': [v: string[]] }>()

const i18n = useI18n()
const id = useId()
const listId = `${id}-list`
const input = ref<HTMLInputElement | null>(null)
const shell = ref<InstanceType<typeof FieldShell> | null>(null)
const box = computed(() => shell.value?.box ?? null)
const pop = ref<HTMLElement | null>(null)
const layer = usePopoverLayer(box, pop, () => box.value?.getBoundingClientRect().width || 0, { takeFocus: false })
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
  emit(
    'update:modelValue',
    props.modelValue.filter((item) => item !== value),
  )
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
  <FieldShell
    ref="shell"
    prefix="ms"
    :label="label"
    :label-for="id"
    :label-id="`${id}-label`"
    :required="required"
    :count="max !== undefined ? i18n.t('nebula.multiSelect.count', { n: modelValue.length, max }) : undefined"
    :disabled="disabled"
    :invalid="!!error"
    :open="layer.open.value"
    :message-id="`${id}-note`"
    :error="error"
    error-icon="warning"
    :status="full ? i18n.t('nebula.multiSelect.maxReached') : ''"
    :hint="hint"
    @box-click="onFieldClick"
  >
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
      class="n-field-input ms-input"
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
    <NebulaIcon name="down" :size="18" class="ms-chev" />
    <template #after>
      <span class="sr-only ms-live" aria-live="polite" aria-atomic="true">{{ announcement }}</span>
      <Teleport to="body">
        <div
          v-if="layer.open.value"
          :id="`${id}-pop`"
          ref="pop"
          class="glass n-popover n-popover-list ms-pop"
          :class="{ 'is-tight': layer.placement.value.tight }"
          :style="{
            zIndex: layer.zIndex(1),
            left: `${layer.placement.value.x}px`,
            top: `${layer.placement.value.y}px`,
            width: `${layer.placement.value.width}px`,
            maxHeight: `${layer.placement.value.maxHeight}px`,
          }"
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
              <NebulaIcon v-if="chosen(option.value)" name="check" :size="16" />
            </li>
          </ul>
          <p v-if="visible.length === 0" class="n-listbox-status ms-status" role="status">{{ i18n.t('nebula.multiSelect.empty') }}</p>
        </div>
      </Teleport>
    </template>
  </FieldShell>
</template>

<style src="../styles/field-listbox.css"></style>

<style scoped>
.n-field :deep(.ms-field) {
  flex-wrap: wrap;
  padding: var(--sp-1) var(--sp-3) var(--sp-1) var(--sp-4);
  cursor: text;
}
.n-field.is-disabled :deep(.ms-field) {
  opacity: 1;
  cursor: not-allowed;
  box-shadow: var(--inset);
}
.n-field :deep(.ms-field:has(.tag-chip-remove:focus-visible)) {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
.ms-input {
  min-width: 6rem;
  height: calc(var(--h-control) - var(--sp-2));
}
.ms-chev {
  flex: none;
  margin-left: auto;
  color: var(--text-2);
  transition: transform var(--dur);
}
.ms.is-open .ms-chev {
  transform: rotate(180deg);
}
.ms.is-disabled .ms-chev {
  opacity: var(--op-disabled);
}
.ms.is-disabled .ms-input {
  opacity: var(--op-disabled);
}
</style>
