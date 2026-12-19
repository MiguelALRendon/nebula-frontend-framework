<script setup lang="ts">
import { computed, onMounted, onUpdated, ref, useTemplateRef } from 'vue'
import TagChip from './internal/TagChip.vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'
import { useStatusLook } from '../utils/statusLook'
import { toneClass, type NebulaTone } from '../utils/tones'

const props = defineProps<{
  tone?: NebulaTone
  substate?: string
  selected?: boolean
  selectable?: boolean
  removable?: boolean
  disabled?: boolean
  label?: string
}>()
const emit = defineEmits<{ 'update:selected': [selected: boolean]; remove: [] }>()
const i18n = useI18n()
const look = useStatusLook(() => props)
const content = useTemplateRef<HTMLElement>('content')
const rendered = ref('')
const read = () => (rendered.value = content.value!.textContent!.trim())
onMounted(read)
onUpdated(read)
const name = computed(() => props.label || rendered.value || look.value.text)

function toggle(): void {
  if (props.selectable) emit('update:selected', !props.selected)
}
function remove(): void {
  if (props.removable && !props.disabled) emit('remove')
}
</script>

<template>
  <TagChip
    as="span"
    variant="tone"
    class="chip"
    :class="[toneClass(look.tone), { selected }]"
    :label="name"
    :remove-label="i18n.t('nebula.chip.remove', { label: name })"
    :removable="removable"
    :disabled="disabled"
    @remove="remove"
    @keydown.delete="remove"
  >
    <button class="chip-main" type="button" :aria-pressed="selectable ? !!selected : undefined" :disabled="disabled" @click="toggle" @keydown.delete="remove">
      <NebulaIcon v-if="selected" name="check" class="chip-check" />
      <NebulaIcon :name="look.icon" class="chip-ic" />
      <span ref="content" class="chip-text"
        ><slot>{{ look.text }}</slot></span
      >
    </button>
  </TagChip>
</template>

<style scoped src="../styles/tones.css"></style>

<style scoped>
.chip {
  transition: box-shadow var(--dur);
}
.chip:not(.selected):has(.chip-main:hover:not(:disabled)) {
  box-shadow: var(--ring-control), var(--elev-2);
}
.chip:has(.chip-main:active:not(:disabled)) {
  box-shadow: var(--ring-control), var(--inset);
}
.chip-main {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  min-width: var(--tap);
  min-height: var(--h-control-sm);
  padding: var(--sp-1) var(--sp-2) var(--sp-1) var(--sp-3);
  border-radius: var(--r-pill);
  color: inherit;
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  text-align: left;
}
.chip:has(.chip-main:focus-visible) {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
.chip-main:focus-visible {
  outline: 0;
}
.chip-check,
.chip-ic {
  flex: none;
  width: calc(var(--h-control-sm) * 0.45);
  height: calc(var(--h-control-sm) * 0.45);
  color: var(--tone-ic);
}
.chip-text {
  min-width: 0;
  overflow-wrap: anywhere;
}
</style>
