<script setup lang="ts">
import { matchesText } from '../utils/textFilter'
import { computed, nextTick, ref, useId, watch } from 'vue'
import NebulaFloatingWindow from './NebulaFloatingWindow.vue'
import NebulaButton from './NebulaButton.vue'
import NebulaCheckbox from './NebulaCheckbox.vue'
import FieldShell from './internal/FieldShell.vue'
import TagChip from './internal/TagChip.vue'
import NebulaIcon from './NebulaIcon.vue'
import NebulaAvatar from './NebulaAvatar.vue'
import type { IconName } from '../icons/index'
import { useI18n } from '../utils/i18n'

export interface PickItem {
  id: string
  title: string
  sub?: string
  avatar?: { name: string; hue?: number }
  meta?: string
}
const props = defineProps<{
  modelValue: string[]
  items: PickItem[]
  label?: string
  title: string
  icon?: IconName
  placeholder?: string
  multiple?: boolean
  required?: boolean
  disabled?: boolean
  error?: string
  filter?: (item: PickItem, query: string) => boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [v: string[]] }>()
const id = useId()
const i18n = useI18n()
const open = ref(false)
const q = ref('')
const draft = ref<string[]>([])
watch(open, (o) => {
  if (o) {
    draft.value = [...props.modelValue]
    q.value = ''
  }
})
const matches = (item: PickItem, query: string) => [item.title, item.sub ?? '', item.id].some((text) => matchesText(text, query))
const shown = computed(() => props.items.filter((item) => (props.filter ?? matches)(item, q.value)))
const chips = ref<HTMLElement | null>(null)
const chosen = computed(() => props.items.filter((i) => props.modelValue.includes(i.id)))
const tog = (i: string) => {
  if (props.multiple) draft.value = draft.value.includes(i) ? draft.value.filter((x) => x !== i) : [...draft.value, i]
  else draft.value = [i]
}
function apply() {
  emit('update:modelValue', draft.value)
  open.value = false
}
async function remove(i: string) {
  const at = chosen.value.findIndex((item) => item.id === i)
  emit(
    'update:modelValue',
    props.modelValue.filter((x) => x !== i),
  )
  await nextTick()
  const buttons = chips.value!.querySelectorAll<HTMLElement>('.chip button')
  const next = buttons[Math.min(at, buttons.length - 1)] ?? chips.value!.parentElement!.querySelector<HTMLElement>(':scope > button')
  next?.focus()
}
</script>

<template>
  <FieldShell
    prefix="field"
    :box="false"
    :label="label"
    label-class="label"
    :label-for="id"
    :required="required"
    :disabled="disabled"
    :message-id="`${id}-m`"
    :error="error"
    small
    error-icon="warning"
    error-icon-filled
    :note-icon-size="14"
    class="is-object"
    :class="{ sunk: chosen.length, err: !!error, dis: disabled }"
  >
    <div class="control">
      <div ref="chips" class="chips" :aria-disabled="disabled || undefined">
        <TagChip
          v-for="c in chosen"
          :key="c.id"
          as="span"
          tinted
          class="chip"
          :disabled="disabled"
          :label="c.title"
          :remove-label="i18n.t('nebula.objectpicker.remove', { label: c.title })"
          :icon-size="12"
          :icon-stroke="3"
          @remove="remove(c.id)"
        >
          <slot name="chip" :item="c"
            ><NebulaAvatar v-if="c.avatar" :name="c.avatar.name" :hue="c.avatar.hue" :size="22" /><span class="chip-text">{{ c.title }}</span></slot
          >
        </TagChip>
        <span v-if="!chosen.length" class="ph">{{ placeholder ?? i18n.t('nebula.objectpicker.none') }}</span>
      </div>
      <NebulaButton
        :id="id"
        type="button"
        size="sm"
        variant="bordered"
        :icon="icon ?? 'search'"
        :label="i18n.t('nebula.objectpicker.choose', { label: label ?? title })"
        :aria-describedby="error ? `${id}-m` : undefined"
        :disabled="disabled"
        @click="open = true"
      />
    </div>
    <template #after>
      <NebulaFloatingWindow v-model="open" :title="title" size="lg">
        <div class="pk">
          <div class="search"
            ><NebulaIcon name="search" :size="18" /><input
              v-model="q"
              type="search"
              :placeholder="i18n.t('nebula.objectpicker.search')"
              :aria-label="i18n.t('nebula.objectpicker.searchLabel')"
              data-autofocus
          /></div>
          <ul class="list" role="listbox" :aria-multiselectable="multiple">
            <li v-for="i in shown" :key="i.id" role="option" :aria-selected="draft.includes(i.id)" :class="{ on: draft.includes(i.id) }" @click="tog(i.id)">
              <NebulaCheckbox :model-value="draft.includes(i.id)" :label="i.title" @update:model-value="tog(i.id)" />
              <slot name="item" :item="i" :selected="draft.includes(i.id)">
                <NebulaAvatar v-if="i.avatar" :name="i.avatar.name" :hue="i.avatar.hue" />
                <div class="grow"
                  ><b>{{ i.title }}</b
                  ><small>{{ i.sub }}</small></div
                >
                <span v-if="i.meta" class="mono meta">{{ i.meta }}</span>
              </slot>
            </li>
            <li v-if="!shown.length" class="none">{{ i18n.t('nebula.objectpicker.noMatches', { query: q }) }}</li>
          </ul>
          <p class="faint foot">{{
            i18n.t(draft.length === 1 ? 'nebula.objectpicker.selectedOne' : 'nebula.objectpicker.selectedMany', { count: draft.length })
          }}</p>
        </div>
        <template #footer
          ><NebulaButton variant="bordered" @click="open = false">{{ i18n.t('nebula.common.cancel') }}</NebulaButton
          ><NebulaButton icon="check" @click="apply">{{ i18n.t('nebula.objectpicker.apply') }}</NebulaButton></template
        >
      </NebulaFloatingWindow>
    </template>
  </FieldShell>
</template>

<style scoped>
.chip-text {
  min-width: 0;
  overflow-wrap: anywhere;
}
.chips {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
  min-width: 0;
  padding: var(--sp-1) 0;
}
.ph {
  color: var(--text-3);
}
.control :deep(.btn:focus-visible) {
  outline-offset: calc(var(--focus-w) * -1);
  outline-color: var(--link-strong);
  box-shadow: none;
}
.pk {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
}
.search {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  height: var(--h-control);
  padding: 0 var(--sp-4);
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: var(--inset);
  color: var(--text-3);
}
.search:focus-within {
  box-shadow: var(--inset), var(--halo-focus);
}
.search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: none;
  color: var(--text);
}
.list {
  max-height: calc(var(--h-option) * 8.5);
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
  padding: var(--sp-1);
}
.list li {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  min-height: var(--h-option);
  padding: var(--sp-2) var(--sp-3);
  border-radius: var(--r-md);
  cursor: pointer;
}
.list li:hover {
  background: var(--glass-hover);
}
.list li.on {
  background: var(--selected-bg);
  box-shadow: var(--selected-glow);
}
.grow {
  overflow-wrap: anywhere;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
small {
  color: var(--text-3);
  font-size: var(--fs-xs);
}
.meta {
  font-size: var(--fs-xs);
  color: var(--text-3);
}
.none {
  color: var(--text-2);
  justify-content: center;
  overflow-wrap: anywhere;
}
.foot {
  font-size: var(--fs-xs);
}
</style>
