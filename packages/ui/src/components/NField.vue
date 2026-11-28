<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import NIcon from './NIcon.vue'
import type { IconName } from '../icons/index'

/* Campo neumórfico: elevado en reposo → hundido al editar o mientras conserva contenido (§10.2). */
const props = withDefaults(defineProps<{
  modelValue?: string | number
  label?: string
  type?: 'text' | 'number' | 'email' | 'textarea' | 'search'
  placeholder?: string
  icon?: IconName
  required?: boolean
  disabled?: boolean
  error?: string
  success?: string
  hint?: string
  suffix?: string
  rows?: number
  min?: number
  max?: number
  forceState?: 'focus'
  mono?: boolean
}>(), { type: 'text', rows: 4 })
const emit = defineEmits<{ 'update:modelValue': [v: string]; blur: []; focus: [] }>()

const id = useId()
const focused = ref(false)
const filled = computed(() => String(props.modelValue ?? '') !== '')
const state = computed(() => (props.error ? 'error' : props.success ? 'success' : ''))
const sunk = computed(() => focused.value || filled.value || props.forceState === 'focus')
const onInput = (e: Event) => emit('update:modelValue', (e.target as HTMLInputElement).value)
</script>

<template>
  <div class="field" :class="[state && `is-${state}`, { sunk, disabled, focus: focused || forceState === 'focus', ta: type === 'textarea' }]">
    <label v-if="label" :for="id" class="label">
      {{ label }}<span v-if="required" class="req" aria-hidden="true"> *</span><span v-if="required" class="sr-only"> (obligatorio)</span>
    </label>
    <div class="control">
      <NIcon v-if="icon" :name="icon" :size="18" class="lead" />
      <textarea v-if="type === 'textarea'" :id="id" :value="modelValue" :rows="rows" :placeholder="placeholder" :disabled="disabled" :required="required"
        :aria-invalid="!!error || undefined" :aria-describedby="`${id}-m`" @input="onInput" @focus="focused = true; emit('focus')" @blur="focused = false; emit('blur')" />
      <input v-else :id="id" :type="type" :value="modelValue" :placeholder="placeholder" :disabled="disabled" :required="required" :min="min" :max="max"
        :class="{ mono }" :aria-invalid="!!error || undefined" :aria-describedby="`${id}-m`" @input="onInput" @focus="focused = true; emit('focus')" @blur="focused = false; emit('blur')" />
      <span v-if="suffix" class="suffix">{{ suffix }}</span>
      <NIcon v-if="state === 'error'" name="error" :size="18" class="state-ic e" filled />
      <NIcon v-else-if="state === 'success'" name="success" :size="18" class="state-ic s" filled />
    </div>
    <p :id="`${id}-m`" class="msg" :class="state ? `m-${state}` : ''" :role="error ? 'alert' : undefined">
      <template v-if="error"><NIcon name="warning" :size="14" filled />{{ error }}</template>
      <template v-else-if="success"><NIcon name="check" :size="14" />{{ success }}</template>
      <template v-else-if="hint">{{ hint }}</template>
    </p>
  </div>
</template>

<style scoped>
.field { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.label { font-size: var(--fs-sm); font-weight: 600; color: var(--text-2); padding-left: var(--sp-4); }
.req { color: var(--error-ic); }
.control {
  display: flex; align-items: center; gap: var(--sp-2); min-height: var(--h-control); padding: 0 var(--sp-4); border-radius: var(--r-pill);
  background: var(--surface); box-shadow: var(--elev-1);
  transition: box-shadow 150ms var(--ease-out), transform 360ms var(--ease-spring);
}
.ta .control { align-items: flex-start; padding: var(--sp-3) var(--sp-4); border-radius: var(--r-md); }
.control:hover { box-shadow: var(--elev-2); }
.sunk .control { box-shadow: var(--inset); }
.focus .control { box-shadow: var(--inset), 0 0 0 2px var(--focus); }
.is-error .control { box-shadow: var(--inset), 0 0 0 2px var(--error-em); }
.is-error.focus .control { box-shadow: var(--inset), 0 0 0 2px var(--error-ic), 0 0 0 5px color-mix(in srgb, var(--error-em) 25%, transparent); }
.is-success .control { box-shadow: var(--inset), 0 0 0 2px var(--success-em); }
.is-error .control { animation: shake 320ms var(--ease-out); }
.disabled .control { box-shadow: none; background: var(--card-sunken); opacity: 0.6; cursor: not-allowed; }
input, textarea { flex: 1; min-width: 0; border: 0; background: transparent; outline: 0; height: var(--h-control); font-size: var(--fs-md); color: var(--text); }
textarea { height: auto; resize: vertical; min-height: 96px; line-height: 1.55; font-family: inherit; }
input::placeholder, textarea::placeholder { color: var(--text-3); }
input:disabled, textarea:disabled { cursor: not-allowed; }
input.mono { font-family: var(--font-mono); font-size: var(--fs-sm); }
.lead { color: var(--text-3); }
.focus .lead { color: var(--link); }
.suffix { color: var(--text-3); font-size: var(--fs-sm); font-weight: 600; }
.state-ic.e { color: var(--error-ic); } .state-ic.s { color: var(--success-ic); }
.msg { display: flex; align-items: center; gap: 6px; min-height: 18px; padding-left: var(--sp-4); font-size: var(--fs-xs); color: var(--text-3); margin-top: -2px; }
.msg:empty { min-height: 0; }
.m-error { color: var(--error-fg); font-weight: 560; } .m-success { color: var(--success-fg); font-weight: 560; }
.m-error .n-icon { color: var(--error-ic); } .m-success .n-icon { color: var(--success-ic); }
</style>
