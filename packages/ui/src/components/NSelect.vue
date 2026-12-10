<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId } from 'vue'
import NIcon from './NIcon.vue'
import { useListbox } from '../utils/useListbox'
import type { IconName } from '../icons/index'

export interface Opt { value: string; label: string; icon?: IconName; hint?: string }
const props = defineProps<{ modelValue?: string; options: Opt[]; label?: string; placeholder?: string; required?: boolean; error?: string; disabled?: boolean; icon?: IconName; hint?: string }>()
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const id = useId()
const open = ref(false)
const btn = ref<HTMLButtonElement>()
const list = ref<HTMLElement | null>(null)
const pos = ref({ x: 0, y: 0, w: 0, origin: 'top', maxH: 280 })
const current = computed(() => props.options.find((o) => o.value === props.modelValue))
const { active, optionId, handleNavKey } = useListbox(id, () => props.options.length, { open, show, hide }, list, {
  refocusOnEscape: true,
  disabled: () => !!props.disabled,
  initial: () => Math.max(0, props.options.findIndex((o) => o.value === props.modelValue)),
  select: (index) => pickAt(index),
})

async function show() {
  if (props.disabled) return
  const r = btn.value!.getBoundingClientRect()
  const below = window.innerHeight - r.bottom
  const flip = below < 240 && r.top > below
  active.value = Math.max(0, props.options.findIndex((o) => o.value === props.modelValue))
  pos.value = { x: r.left, y: flip ? r.top - 8 : r.bottom + 8, w: r.width, origin: flip ? 'bottom' : 'top', maxH: Math.min(280, (flip ? r.top : below) - 24) }
  open.value = true
  document.addEventListener('pointerdown', away, true)
  await nextTick(); list.value?.focus()
}
function hide(refocus = true) { open.value = false; document.removeEventListener('pointerdown', away, true); if (refocus) btn.value?.focus() }
function away(e: Event) { if (!list.value?.contains(e.target as Node) && !btn.value?.contains(e.target as Node)) hide(false) }
function pick(o: Opt) { emit('update:modelValue', o.value); hide() }
function pickAt(index: number) {
  const option = props.options[index]
  if (option) pick(option)
}
function key(e: KeyboardEvent) {
  if (e.key === ' ') { pickAt(active.value); e.preventDefault() }
  else if (e.key === 'Tab') hide()
  else void handleNavKey(e)
}
onBeforeUnmount(() => document.removeEventListener('pointerdown', away, true))
</script>

<template>
  <div class="field" :class="{ sunk: open || !!current, err: !!error, dis: disabled }">
    <label v-if="label" :id="`${id}-l`" class="label">{{ label }}<span v-if="required" class="req" aria-hidden="true"> *</span></label>
    <button ref="btn" type="button" class="control" :disabled="disabled" aria-haspopup="listbox" :aria-expanded="open" :aria-labelledby="label ? `${id}-l` : undefined" @click="open ? hide() : show()" @keydown="handleNavKey">
      <NIcon v-if="icon" :name="icon" :size="18" class="lead" />
      <span class="val" :class="{ ph: !current }">
        <NIcon v-if="current?.icon" :name="current.icon" :size="17" />{{ current?.label ?? placeholder ?? 'Seleccionar…' }}
      </span>
      <NIcon name="down" :size="18" class="chev" :class="{ flip: open }" />
    </button>
    <p class="msg" :class="{ e: error }" :role="error ? 'alert' : undefined"><template v-if="error"><NIcon name="warning" :size="14" filled />{{ error }}</template><template v-else-if="hint">{{ hint }}</template></p>
    <Teleport to="body">
      <Transition name="pop">
        <ul v-if="open" ref="list" class="glass listbox" role="listbox" tabindex="-1" :aria-activedescendant="optionId(active)" :style="{ left: pos.x + 'px', top: pos.y + 'px', minWidth: pos.w + 'px', maxHeight: pos.maxH + 'px', transform: pos.origin === 'bottom' ? 'translateY(-100%)' : undefined, transformOrigin: `${pos.origin} left` }" @keydown="key">
          <li v-for="(o, i) in options" :id="optionId(i)" :key="o.value" role="option" :aria-selected="o.value === modelValue" :class="{ act: i === active, sel: o.value === modelValue }" @pointerenter="active = i" @click="pick(o)">
            <NIcon v-if="o.icon" :name="o.icon" :size="17" />
            <span class="t">{{ o.label }}<small v-if="o.hint">{{ o.hint }}</small></span>
            <NIcon v-if="o.value === modelValue" name="check" :size="16" />
          </li>
        </ul>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.field { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.label { font-size: var(--fs-sm); font-weight: var(--fw-strong); color: var(--text-2); padding-left: var(--sp-4); }
.req { color: var(--error-ic); }
.control { display: flex; align-items: center; gap: var(--sp-2); min-height: var(--h-control); padding: 0 var(--sp-4); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--elev-1); text-align: left; width: 100%; transition: box-shadow 150ms var(--ease-out); }
.control:hover:not(:disabled) { box-shadow: var(--elev-2); }
.sunk .control { box-shadow: var(--inset); }
.control[aria-expanded='true'] { box-shadow: var(--inset), var(--halo-focus); }
.err .control { box-shadow: var(--inset), var(--halo-error); }
.dis .control { opacity: 0.55; cursor: not-allowed; background: var(--card-sunken); box-shadow: none; }
.val { flex: 1; display: flex; align-items: center; gap: 8px; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ph { color: var(--text-3); }
.lead { color: var(--text-3); }
.chev { color: var(--text-3); transition: transform 420ms var(--ease-spring); } .chev.flip { transform: rotate(180deg); }
.msg { display: flex; align-items: center; gap: 6px; padding-left: var(--sp-4); font-size: var(--fs-xs); color: var(--text-3); margin-top: -2px; }
.msg:empty { display: none; } .msg.e { color: var(--error-fg); font-weight: var(--fw-medium); } .msg.e .n-icon { color: var(--error-ic); }
.listbox { position: fixed; z-index: 900; margin: 0; padding: var(--sp-2); border-radius: var(--r-md); overflow: auto; outline: 0; }
li { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: var(--r-sm); cursor: pointer; font-size: var(--fs-md); }
li.act { background: var(--glass-hover); }
li.sel { color: var(--link); font-weight: var(--fw-strong); }
.t { flex: 1; display: flex; flex-direction: column; } small { color: var(--text-3); font-size: var(--fs-xs); }
</style>
