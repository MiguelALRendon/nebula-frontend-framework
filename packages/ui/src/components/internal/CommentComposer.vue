<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useId, watchEffect } from 'vue'
import NebulaTextarea from '../NebulaTextarea.vue'
import { useI18n } from '../../utils/i18n'
import { applyMention, mentionQuery, type MentionOption } from '../../utils/mentions'

const props = withDefaults(
  defineProps<{ modelValue: string; label: string; options?: MentionOption[]; autofocus?: boolean; closable?: boolean; maxLength?: number }>(),
  {
    options: () => [],
  },
)
const emit = defineEmits<{ 'update:modelValue': [value: string]; 'mention-query': [text: string]; cancel: []; submit: [] }>()

const i18n = useI18n()
const uid = useId()
const box = ref<HTMLElement | null>(null)
const open = ref(false)
const active = ref(0)
const visible = computed(() => open.value && props.options.length > 0)
const listId = `${uid}-list`
const optionId = (index: number) => `${uid}-option-${index}`
const area = (): HTMLTextAreaElement | null => box.value?.querySelector('textarea') ?? null

function onText(value: string): void {
  emit('update:modelValue', value)
  const query = mentionQuery(value, area()?.selectionStart ?? value.length)
  open.value = query !== null
  active.value = 0
  if (query !== null) emit('mention-query', query)
}

async function pick(index: number): Promise<void> {
  const option = props.options[index]
  const element = area()
  open.value = false
  if (!option || !element) return
  const result = applyMention(element.value, element.selectionStart ?? element.value.length, option.id)
  if (!result) return
  emit('update:modelValue', result.text)
  await nextTick()
  element.focus()
  element.setSelectionRange(result.caret, result.caret)
}

function onKey(event: KeyboardEvent): void {
  const count = props.options.length
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault()
    open.value = false
    emit('submit')
  } else if (visible.value && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
    event.preventDefault()
    active.value = (active.value + (event.key === 'ArrowDown' ? 1 : count - 1)) % count
  } else if (visible.value && event.key === 'Enter') {
    event.preventDefault()
    void pick(active.value)
  } else if (event.key === 'Escape' && (visible.value || props.closable)) {
    event.preventDefault()
    event.stopPropagation()
    if (visible.value) open.value = false
    else emit('cancel')
  }
}

function onFocusOut(event: FocusEvent): void {
  if (!box.value?.contains(event.relatedTarget as Node | null)) open.value = false
}

watchEffect(
  () => {
    const element = area()
    if (!element) return
    element.setAttribute('aria-autocomplete', 'list')
    if (visible.value) {
      element.setAttribute('aria-controls', listId)
      element.setAttribute('aria-activedescendant', optionId(active.value))
    } else {
      element.removeAttribute('aria-controls')
      element.removeAttribute('aria-activedescendant')
    }
  },
  { flush: 'post' },
)

onMounted(() => {
  if (props.autofocus) area()?.focus()
})
</script>

<template>
  <div ref="box" class="composer" @keydown="onKey" @focusout="onFocusOut">
    <NebulaTextarea :label="label" :model-value="modelValue" :maxlength="maxLength" @update:model-value="onText" />
    <div v-if="visible" class="mention-list">
      <ul :id="listId" class="n-listbox" role="listbox" :aria-label="i18n.t('nebula.comments.mentions')">
        <li
          v-for="(option, index) in options"
          :id="optionId(index)"
          :key="option.id"
          class="n-option"
          :class="{ 'is-active': index === active }"
          role="option"
          :aria-selected="index === active"
          @mousedown.prevent
          @click="pick(index)"
        >
          <span class="n-option-text">{{ option.label }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<style src="../../styles/field-listbox.css"></style>

<style scoped>
.composer {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  min-width: 0;
}
.mention-list {
  padding: var(--sp-2);
  border-radius: var(--r-card);
  background: var(--card);
  box-shadow: var(--card-shadow);
}
</style>
