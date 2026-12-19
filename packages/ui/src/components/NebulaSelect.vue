<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import FieldShell from './internal/FieldShell.vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'
import { MAX_LIST_HEIGHT, usePopoverLayer } from '../utils/popoverLayer'
import { useListbox } from '../utils/useListbox'
import { ICON_SIZE } from '../utils/iconSizes'
import type { IconName } from '../icons/index'

export interface Opt {
  value: string
  label: string
  icon?: IconName
  hint?: string
}
const props = defineProps<{
  modelValue?: string
  options: Opt[]
  label?: string
  placeholder?: string
  required?: boolean
  error?: string
  disabled?: boolean
  icon?: IconName
  hint?: string
  id?: string
  describedBy?: string
  invalid?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const generatedId = useId()
const i18n = useI18n()
const controlId = computed(() => props.id ?? generatedId)
const btn = ref<HTMLButtonElement | null>(null)
const list = ref<HTMLElement | null>(null)
const layer = usePopoverLayer(btn, list, () => btn.value?.getBoundingClientRect().width || 0)
const open = layer.open
const current = computed(() => props.options.find((o) => o.value === props.modelValue))
const listId = computed(() => `${controlId.value}-list`)
const selectedIndex = computed(() =>
  Math.max(
    0,
    props.options.findIndex((o) => o.value === props.modelValue),
  ),
)
const activeDescendant = computed(() => (active.value >= 0 && active.value < props.options.length ? optionId(active.value) : undefined))
const messageId = computed(() => `${controlId.value}-m`)
const describedByIds = computed(() => [props.describedBy, props.error || props.hint ? messageId.value : undefined].filter(Boolean).join(' ') || undefined)
const { active, optionId, handleNavKey } = useListbox(controlId, () => props.options.length, layer, list, {
  refocusOnEscape: true,
  disabled: () => !!props.disabled,
  initial: () => selectedIndex.value,
  labelAt: (index) => props.options[index]?.label ?? '',
  select: (index) => pickAt(index),
})

async function show() {
  if (props.disabled || open.value) return
  active.value = selectedIndex.value
  await layer.show()
}
function hide(refocus = true) {
  layer.hide(refocus)
}
function pick(o: Opt) {
  emit('update:modelValue', o.value)
  hide()
}
function pickAt(index: number) {
  const option = props.options[index]
  if (option) pick(option)
}
function key(e: KeyboardEvent) {
  if (e.key === ' ') {
    pickAt(active.value)
    e.preventDefault()
  } else if (e.key === 'Tab') hide()
  else void handleNavKey(e)
}
</script>

<template>
  <FieldShell
    prefix="field"
    :box="false"
    :label="label"
    label-class="label"
    label-tag="label"
    :label-id="`${controlId}-l`"
    :required="required"
    :error="error"
    :hint="hint"
    :message-id="messageId"
    small
    error-icon="warning"
    error-icon-filled
    :note-icon-size="ICON_SIZE.small"
    class="is-select"
    :class="{ sunk: open || !!current, err: !!error || invalid, dis: disabled }"
  >
    <button
      :id="props.id"
      ref="btn"
      type="button"
      class="control"
      :disabled="disabled"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="open ? listId : undefined"
      :aria-labelledby="label ? `${controlId}-l ${controlId}-v` : undefined"
      :aria-describedby="describedByIds"
      :aria-invalid="invalid || undefined"
      @click="open ? hide() : show()"
      @keydown="handleNavKey"
    >
      <NebulaIcon v-if="icon" :name="icon" :size="ICON_SIZE.field" class="lead" />
      <span :id="`${controlId}-v`" class="val" :class="{ ph: !current }">
        <NebulaIcon v-if="current?.icon" :name="current.icon" :size="ICON_SIZE.value" />{{
          current?.label ?? placeholder ?? i18n.t('nebula.select.placeholder')
        }}
      </span>
      <NebulaIcon name="down" :size="ICON_SIZE.field" class="chev" :class="{ flip: open }" />
    </button>
    <template #after>
      <Teleport to="body">
        <Transition name="pop">
          <ul
            v-if="open"
            :id="listId"
            ref="list"
            class="glass listbox"
            role="listbox"
            tabindex="-1"
            :aria-activedescendant="activeDescendant"
            :style="{
              zIndex: layer.zIndex(1),
              left: `${layer.placement.value.x}px`,
              top: `${layer.placement.value.y}px`,
              width: `${layer.placement.value.width}px`,
              maxHeight: `${Math.min(MAX_LIST_HEIGHT, layer.placement.value.maxHeight)}px`,
              transformOrigin: layer.placement.value.flip ? 'bottom left' : 'top left',
            }"
            @keydown="key"
          >
            <li v-if="options.length === 0" class="empty" role="option" aria-disabled="true" aria-selected="false">{{ i18n.t('nebula.select.empty') }}</li>
            <li
              v-for="(o, i) in options"
              :id="optionId(i)"
              :key="o.value"
              role="option"
              :aria-selected="o.value === modelValue"
              :class="{ act: i === active, sel: o.value === modelValue }"
              @pointerenter="active = i"
              @click="pick(o)"
            >
              <NebulaIcon v-if="o.icon" :name="o.icon" :size="ICON_SIZE.value" />
              <span class="t"
                >{{ o.label }}<small v-if="o.hint">{{ o.hint }}</small></span
              >
              <NebulaIcon v-if="o.value === modelValue" name="check" :size="ICON_SIZE.option" />
            </li>
          </ul>
        </Transition>
      </Teleport>
    </template>
  </FieldShell>
</template>

<style scoped>
.val {
  flex: 1;
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ph {
  color: var(--text-3);
}
.lead {
  color: var(--text-3);
}
.chev {
  color: var(--text-3);
  transition: transform var(--dur-swing) var(--ease-spring);
}
.chev.flip {
  transform: rotate(180deg);
}
.listbox {
  position: fixed;
  max-width: calc(100vw - var(--sp-1) * 4);
  margin: 0;
  padding: var(--sp-2);
  border-radius: var(--r-md);
  overflow: auto;
  outline: 0;
}
li {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  min-height: var(--h-option);
  padding: var(--sp-2) var(--sp-4);
  border-radius: var(--r-sm);
  cursor: pointer;
  font-size: var(--fs-md);
}
li.empty {
  color: var(--text-3);
  cursor: default;
}
li.act {
  background: var(--glass-hover);
}
li.sel {
  color: var(--link);
  font-weight: var(--fw-strong);
}
.t {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow-wrap: anywhere;
}
small {
  color: var(--text-3);
  font-size: var(--fs-xs);
}
</style>
