<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId } from 'vue'
import FieldShell from './internal/FieldShell.vue'
import NIcon from './NIcon.vue'
import { useI18n } from '../utils/i18n'
import { useLayer } from '../utils/layers'
import { useListbox } from '../utils/useListbox'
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

const EDGE = 8

const generatedId = useId()
const i18n = useI18n()
const controlId = computed(() => props.id ?? generatedId)
const open = ref(false)
const layer = useLayer(open, { restoreFocus: false, onEscape: () => hide() })
const btn = ref<HTMLButtonElement>()
const list = ref<HTMLElement | null>(null)
const pos = ref({ x: 0, y: 0, w: 0, origin: 'top', maxH: 280 })
const current = computed(() => props.options.find((o) => o.value === props.modelValue))
const { active, optionId, handleNavKey } = useListbox(controlId, () => props.options.length, { open, show, hide }, list, {
  refocusOnEscape: true,
  disabled: () => !!props.disabled,
  initial: () =>
    Math.max(
      0,
      props.options.findIndex((o) => o.value === props.modelValue),
    ),
  select: (index) => pickAt(index),
})

async function show() {
  if (props.disabled) return
  const r = btn.value!.getBoundingClientRect()
  const below = window.innerHeight - r.bottom
  const flip = below < 240 && r.top > below
  active.value = Math.max(
    0,
    props.options.findIndex((o) => o.value === props.modelValue),
  )
  pos.value = {
    x: r.left,
    y: flip ? r.top - 8 : r.bottom + 8,
    w: Math.min(r.width, window.innerWidth - 2 * EDGE),
    origin: flip ? 'bottom' : 'top',
    maxH: Math.min(280, (flip ? r.top : below) - 24),
  }
  open.value = true
  document.addEventListener('pointerdown', away, true)
  await nextTick()
  if (!list.value) return
  pos.value.x = Math.max(EDGE, Math.min(r.left, window.innerWidth - EDGE - Math.max(pos.value.w, list.value.offsetWidth)))
  list.value.focus()
}
function hide(refocus = true) {
  open.value = false
  document.removeEventListener('pointerdown', away, true)
  if (refocus) btn.value?.focus()
}
function away(e: Event) {
  if (!list.value?.contains(e.target as Node) && !btn.value?.contains(e.target as Node)) hide(false)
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
onBeforeUnmount(() => document.removeEventListener('pointerdown', away, true))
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
    small
    error-icon="warning"
    error-icon-filled
    :note-icon-size="14"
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
      :aria-labelledby="label ? `${controlId}-l ${controlId}-v` : undefined"
      :aria-describedby="describedBy"
      :aria-invalid="invalid || undefined"
      @click="open ? hide() : show()"
      @keydown="handleNavKey"
    >
      <NIcon v-if="icon" :name="icon" :size="18" class="lead" />
      <span :id="`${controlId}-v`" class="val" :class="{ ph: !current }">
        <NIcon v-if="current?.icon" :name="current.icon" :size="17" />{{ current?.label ?? placeholder ?? i18n.t('nebula.select.placeholder') }}
      </span>
      <NIcon name="down" :size="18" class="chev" :class="{ flip: open }" />
    </button>
    <template #after>
      <Teleport to="body">
        <Transition name="pop">
          <ul
            v-if="open"
            ref="list"
            class="glass listbox"
            role="listbox"
            tabindex="-1"
            :aria-activedescendant="optionId(active)"
            :style="{
              zIndex: layer.zIndex(1),
              left: pos.x + 'px',
              top: pos.y + 'px',
              minWidth: pos.w + 'px',
              maxHeight: pos.maxH + 'px',
              transform: pos.origin === 'bottom' ? 'translateY(-100%)' : undefined,
              transformOrigin: `${pos.origin} left`,
            }"
            @keydown="key"
          >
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
              <NIcon v-if="o.icon" :name="o.icon" :size="17" />
              <span class="t"
                >{{ o.label }}<small v-if="o.hint">{{ o.hint }}</small></span
              >
              <NIcon v-if="o.value === modelValue" name="check" :size="16" />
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
  gap: 8px;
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
  gap: 10px;
  padding: 10px 14px;
  border-radius: var(--r-sm);
  cursor: pointer;
  font-size: var(--fs-md);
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
