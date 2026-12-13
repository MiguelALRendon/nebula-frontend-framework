<script setup lang="ts">
import { matchesText } from '../utils/textFilter'
import { computed, nextTick, ref, useId, watch } from 'vue'
import NebulaFloatingWindow from './NebulaFloatingWindow.vue'
import NButton from './NButton.vue'
import NCheckbox from './NCheckbox.vue'
import FieldShell from './internal/FieldShell.vue'
import TagChip from './internal/TagChip.vue'
import NIcon from './NIcon.vue'
import NAvatar from './NAvatar.vue'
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
    :message-id="`${id}-m`"
    :error="error"
    small
    error-icon="warning"
    error-icon-filled
    :note-icon-size="14"
    class="is-object"
    :class="{ sunk: chosen.length, err: !!error }"
  >
    <div class="control">
      <div ref="chips" class="chips">
        <TagChip
          v-for="c in chosen"
          :key="c.id"
          as="span"
          tinted
          class="chip"
          :label="c.title"
          :remove-label="i18n.t('nebula.objectpicker.remove', { label: c.title })"
          :icon-size="12"
          :icon-stroke="3"
          @remove="remove(c.id)"
        >
          <slot name="chip" :item="c"
            ><NAvatar v-if="c.avatar" :name="c.avatar.name" :hue="c.avatar.hue" :size="22" /><span class="chip-text">{{ c.title }}</span></slot
          >
        </TagChip>
        <span v-if="!chosen.length" class="ph">{{ placeholder ?? i18n.t('nebula.objectpicker.none') }}</span>
      </div>
      <NButton
        :id="id"
        type="button"
        size="sm"
        variant="bordered"
        :icon="icon ?? 'search'"
        :label="i18n.t('nebula.objectpicker.choose', { label: label ?? title })"
        :aria-describedby="error ? `${id}-m` : undefined"
        @click="open = true"
      />
    </div>
    <template #after>
      <NebulaFloatingWindow v-model="open" :title="title" size="lg">
        <div class="pk">
          <div class="search"
            ><NIcon name="search" :size="18" /><input
              v-model="q"
              type="search"
              :placeholder="i18n.t('nebula.objectpicker.search')"
              :aria-label="i18n.t('nebula.objectpicker.searchLabel')"
              data-autofocus
          /></div>
          <ul class="list" role="listbox" :aria-multiselectable="multiple">
            <li v-for="i in shown" :key="i.id" role="option" :aria-selected="draft.includes(i.id)" :class="{ on: draft.includes(i.id) }" @click="tog(i.id)">
              <NCheckbox :model-value="draft.includes(i.id)" :label="i.title" @update:model-value="tog(i.id)" />
              <slot name="item" :item="i" :selected="draft.includes(i.id)">
                <NAvatar v-if="i.avatar" :name="i.avatar.name" :hue="i.avatar.hue" :size="34" />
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
          ><NButton variant="bordered" @click="open = false">{{ i18n.t('nebula.common.cancel') }}</NButton
          ><NButton icon="check" @click="apply">{{ i18n.t('nebula.objectpicker.apply') }}</NButton></template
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
  gap: 6px;
  min-width: 0;
  padding: 4px 0;
}
.ph {
  color: var(--text-3);
}
.pk {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
}
.search {
  display: flex;
  align-items: center;
  gap: 10px;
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
  max-height: 340px;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 2px;
}
.list li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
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
