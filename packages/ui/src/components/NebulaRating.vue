<script setup lang="ts">
import { computed, nextTick, ref, useId } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'

const props = withDefaults(
  defineProps<{
    modelValue?: number
    max?: number
    mode?: 'stars' | 'levels'
    levelLabels?: string[]
    label: string
    readonly?: boolean
    disabled?: boolean
    clearable?: boolean
  }>(),
  { modelValue: 0, max: 5, mode: 'stars', clearable: true },
)
const emit = defineEmits<{ 'update:modelValue': [v: number] }>()

const i18n = useI18n()
const id = useId()
const group = ref<HTMLElement | null>(null)
const hover = ref<number | null>(null)

const total = computed(() => Math.max(1, Math.floor(props.max)))
const value = computed(() => Math.min(total.value, Math.max(0, Math.round(Number.isFinite(props.modelValue) ? props.modelValue : 0))))
const steps = computed(() => Array.from({ length: total.value }, (_, index) => index + 1))
const labels = computed(() => (props.levelLabels && props.levelLabels.length === total.value ? props.levelLabels : null))
const stepName = (step: number): string =>
  props.mode === 'levels'
    ? (labels.value?.[step - 1] ?? i18n.t('nebula.rating.level', { n: step }))
    : i18n.t('nebula.rating.value', { n: step, max: total.value })
const shownValue = computed(() =>
  value.value === 0
    ? i18n.t('nebula.rating.none')
    : props.mode === 'levels'
      ? stepName(value.value)
      : i18n.t('nebula.rating.value', { n: value.value, max: total.value }),
)
const lit = (step: number): boolean => step <= (hover.value ?? value.value)
const editable = computed(() => !props.readonly && !props.disabled)
const focusStep = computed(() => (value.value > 0 ? value.value : 1))

function set(next: number): void {
  hover.value = null
  if (!editable.value || next === value.value) return
  emit('update:modelValue', next)
}

function choose(step: number): void {
  if (!editable.value) return
  set(step === value.value && props.clearable ? 0 : step)
}

function focusOn(step: number): void {
  void nextTick(() => group.value?.querySelector<HTMLElement>(`[data-step="${step}"]`)?.focus())
}

function onKeydown(event: KeyboardEvent, step: number): void {
  const moves: Record<string, () => number | null> = {
    ArrowRight: () => Math.min(total.value, step + 1),
    ArrowUp: () => Math.min(total.value, step + 1),
    ArrowLeft: () => Math.max(1, step - 1),
    ArrowDown: () => Math.max(1, step - 1),
    Home: () => 1,
    End: () => total.value,
    ' ': () => step,
    Enter: () => step,
    Delete: () => (props.clearable ? 0 : null),
    Backspace: () => (props.clearable ? 0 : null),
  }
  if (!(event.key in moves)) return
  event.preventDefault()
  const next = moves[event.key]()
  if (next === null || !editable.value) return
  set(next)
  focusOn(next === 0 ? 1 : next)
}

function clear(): void {
  set(0)
  focusOn(1)
}
</script>

<template>
  <div class="rt" :class="[`is-${mode}`, { 'is-disabled': disabled, 'is-readonly': readonly }]">
    <span :id="`${id}-label`" class="n-field-label rt-label">{{ label }}</span>
    <div class="rt-row">
      <div
        ref="group"
        class="rt-steps"
        role="radiogroup"
        :aria-labelledby="`${id}-label`"
        :aria-readonly="readonly || undefined"
        :aria-disabled="disabled || undefined"
        @pointerleave="hover = null"
      >
        <button
          v-for="step in steps"
          :key="step"
          type="button"
          role="radio"
          class="rt-step"
          :class="{ 'is-on': lit(step), 'is-chosen': step === value }"
          :data-step="step"
          :aria-checked="step === value"
          :aria-label="stepName(step)"
          :tabindex="disabled ? -1 : step === focusStep ? 0 : -1"
          :disabled="disabled"
          @click="choose(step)"
          @keydown="onKeydown($event, step)"
          @pointerenter="editable && (hover = step)"
        >
          <NebulaIcon v-if="mode === 'stars'" name="star" :size="22" :filled="lit(step)" />
          <span v-else class="rt-bar" />
        </button>
      </div>
      <span class="rt-value" :class="{ 'n-num': mode === 'stars' }" aria-hidden="true">{{ shownValue }}</span>
      <button v-if="clearable && editable && value > 0" class="rt-clear" type="button" :aria-label="i18n.t('nebula.rating.clear')" @click="clear">
        <NebulaIcon name="close" :size="16" />
      </button>
    </div>
  </div>
</template>

<style src="../styles/field-shell.css"></style>
<style src="../styles/field-listbox.css"></style>

<style scoped>
.rt {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  min-width: 0;
}
.rt-row {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  flex-wrap: wrap;
  padding-left: var(--sp-2);
}
.rt-steps {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
}
.rt-step {
  display: inline-grid;
  place-items: center;
  min-width: max(var(--tap), var(--h-control-sm));
  min-height: max(var(--tap), var(--h-control-sm));
  border-radius: var(--r-pill);
  color: var(--text-2);
  transition:
    transform var(--dur-spring) var(--ease-spring),
    color var(--dur);
}
.rt-step:focus-visible {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
.rt-step.is-on {
  color: var(--link);
}
.rt-step.is-on .n-icon {
  fill: currentColor;
}
.rt-step:hover:not(:disabled) {
  transform: scale(var(--hover-scale));
}
.rt-step:active:not(:disabled) {
  transform: scale(var(--press-scale));
}
.rt-bar {
  display: block;
  width: calc(var(--h-control-sm) - var(--sp-2));
  height: var(--sp-2);
  border-radius: var(--r-pill);
  background: var(--card-sunken);
  box-shadow: var(--ring-primary);
}
.rt-step.is-on .rt-bar {
  background: var(--link);
}
.rt-value {
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  color: var(--text);
}
.rt-clear {
  display: inline-grid;
  place-items: center;
  width: max(var(--tap), var(--h-control-sm));
  height: max(var(--tap), var(--h-control-sm));
  border-radius: var(--r-pill);
  color: var(--link);
  background: var(--surface);
  box-shadow: var(--elev-1), var(--ring-primary);
}
.rt-clear:focus-visible {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
.rt.is-readonly .rt-step {
  cursor: default;
}
.rt.is-readonly .rt-step:hover {
  transform: none;
}
.rt.is-disabled .rt-label {
  color: var(--text-3);
}
.rt.is-disabled .rt-steps {
  opacity: var(--op-disabled);
}
.rt.is-disabled .rt-value {
  color: var(--text-2);
}
.rt.is-disabled .rt-step {
  cursor: not-allowed;
}
</style>
