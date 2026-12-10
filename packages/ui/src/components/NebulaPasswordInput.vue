<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import NIcon from './NIcon.vue'
import { useI18n } from '../utils/i18n'
import { passwordStrength, type Strength } from '../utils/passwordStrength'

const props = withDefaults(defineProps<{
  label: string
  modelValue?: string
  showStrength?: boolean
  autocomplete?: string
  disabled?: boolean
  hint?: string
}>(), { modelValue: '', showStrength: true, autocomplete: 'new-password' })
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const i18n = useI18n()
const inputId = useId()
const describeId = useId()
const visible = ref(false)

const TONES = ['error', 'error', 'warning', 'info', 'success'] as const
const level = computed<Strength>(() => passwordStrength(props.modelValue))
const tone = computed(() => TONES[level.value])
const levelText = computed(() => i18n.t(`nebula.passwordinput.level${level.value}`))
const strengthText = computed(() => i18n.t('nebula.passwordinput.strength', { level: levelText.value }))
const shown = computed(() => props.showStrength && props.modelValue !== '')
</script>

<template>
  <div class="pw" :class="{ 'is-disabled': disabled }">
    <label :for="inputId" class="pw-label">{{ label }}</label>
    <div class="pw-field">
      <input
        :id="inputId"
        class="pw-input"
        :type="visible ? 'text' : 'password'"
        :autocomplete="autocomplete"
        :value="modelValue"
        :disabled="disabled"
        :aria-describedby="shown || hint ? describeId : undefined"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
      <button
        class="pw-eye"
        type="button"
        :aria-pressed="visible"
        :aria-label="visible ? i18n.t('nebula.passwordinput.hide') : i18n.t('nebula.passwordinput.show')"
        :disabled="disabled"
        @click="visible = !visible"
      >
        <NIcon :name="visible ? 'eye-off' : 'eye'" :size="18" />
      </button>
    </div>
    <div :id="describeId" class="pw-info" aria-live="polite">
      <div v-if="shown" class="pw-strength" :class="`is-${tone}`" :data-level="level">
        <span class="pw-bars" aria-hidden="true">
          <i v-for="segment in 4" :key="segment" class="pw-seg" :class="{ 'is-on': segment <= level }" />
        </span>
        <NIcon :name="tone" :size="16" class="pw-icon" />
        <span class="pw-text">{{ strengthText }}</span>
      </div>
      <p v-if="hint" class="pw-hint">{{ hint }}</p>
    </div>
  </div>
</template>

<style scoped>
.pw { display: flex; flex-direction: column; gap: var(--sp-2); min-width: 0; }
.pw-label { padding-left: var(--sp-4); font-size: var(--fs-sm); font-weight: var(--fw-strong); color: var(--text-2); }
.pw-field { display: flex; align-items: center; gap: var(--sp-2); min-height: var(--h-control); padding: 0 var(--sp-2) 0 var(--sp-4); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--inset), var(--ring-primary); }
.pw-field:has(.pw-input:focus-visible) { outline: var(--focus-w) solid var(--focus); outline-offset: var(--focus-off); }
.pw-input { flex: 1; min-width: 0; height: calc(var(--h-control) - var(--sp-1)); border: 0; outline: 0; background: transparent; font-size: var(--fs-md); color: var(--text); }
.pw-input:disabled { cursor: not-allowed; }
.pw-eye { flex: none; display: inline-grid; place-items: center; width: calc(var(--h-control) - var(--sp-2)); height: calc(var(--h-control) - var(--sp-2)); border-radius: var(--r-pill); background: var(--surface); box-shadow: var(--elev-2), var(--ring-primary); color: var(--text); transition: box-shadow var(--dur), transform var(--dur-spring) var(--ease-spring); }
.pw-eye:hover:not(:disabled) { box-shadow: var(--elev-2-hover), var(--ring-primary); }
.pw-eye:active:not(:disabled), .pw-eye[aria-pressed='true'] { box-shadow: var(--inset), var(--ring-primary); }
.pw-eye:disabled { opacity: var(--op-disabled); cursor: not-allowed; box-shadow: var(--elev-1), var(--ring-primary); }
.pw-info { display: flex; flex-direction: column; gap: var(--sp-2); padding-left: var(--sp-4); }
.pw-info:empty { display: none; }
.pw-strength { display: flex; align-items: center; gap: var(--sp-2); font-size: var(--fs-xs); font-weight: var(--fw-medium); }
.pw-bars { display: inline-flex; gap: var(--sp-1); }
.pw-seg { display: block; width: calc(var(--sp-1) * 6); height: var(--sp-2); border-radius: var(--r-pill); background: var(--card-sunken); box-shadow: var(--inset); }
.pw-strength.is-error .pw-seg.is-on { background: var(--error-ic); box-shadow: none; }
.pw-strength.is-warning .pw-seg.is-on { background: var(--warning-ic); box-shadow: none; }
.pw-strength.is-info .pw-seg.is-on { background: var(--info-ic); box-shadow: none; }
.pw-strength.is-success .pw-seg.is-on { background: var(--success-ic); box-shadow: none; }
.pw-strength.is-error { color: var(--error-fg); }
.pw-strength.is-warning { color: var(--warning-fg); }
.pw-strength.is-info { color: var(--info-fg); }
.pw-strength.is-success { color: var(--success-fg); }
.pw-strength.is-error .pw-icon { color: var(--error-ic); }
.pw-strength.is-warning .pw-icon { color: var(--warning-ic); }
.pw-strength.is-info .pw-icon { color: var(--info-ic); }
.pw-strength.is-success .pw-icon { color: var(--success-ic); }
.pw-hint { font-size: var(--fs-xs); color: var(--text-2); }
.pw.is-disabled .pw-label { color: var(--text-3); }
.pw.is-disabled .pw-field { opacity: var(--op-disabled); cursor: not-allowed; }
</style>
