<script setup lang="ts">
import { computed, inject, onBeforeUnmount, useId } from 'vue'
import { RADIO_GROUP, type ChoiceValue } from '../utils/choice'

const props = defineProps<{
  value: ChoiceValue
  label: string
  modelValue?: ChoiceValue
  disabled?: boolean
  name?: string
}>()
const emit = defineEmits<{ 'update:modelValue': [v: ChoiceValue] }>()

const group = inject(RADIO_GROUP, null)
const id = useId()
const labelId = `${id}-label`

group?.register(id, () => ({ value: props.value, disabled: props.disabled === true || group.disabled() }))
onBeforeUnmount(() => group?.unregister(id))

const isDisabled = computed(() => props.disabled === true || group?.disabled() === true)
const checked = computed(() => (group ? group.selected() : props.modelValue) === props.value)
const tabindex = computed(() => {
  if (isDisabled.value) return -1
  return group ? (group.tabValue() === props.value ? 0 : -1) : 0
})
const fieldName = computed(() => props.name ?? group?.name())

function choose(): void {
  if (isDisabled.value || checked.value) return
  if (group) group.select(props.value)
  else emit('update:modelValue', props.value)
}
</script>

<template>
  <label class="nr" :class="{ 'is-selected': checked, 'is-disabled': isDisabled }">
    <button
      class="nr-control"
      type="button"
      role="radio"
      :aria-checked="checked"
      :aria-labelledby="labelId"
      :disabled="isDisabled"
      :tabindex="tabindex"
      @click="choose"
    >
      <span class="nr-dot" />
    </button>
    <span :id="labelId" class="nr-label">{{ label }}</span>
    <input v-if="fieldName && checked" type="hidden" :name="fieldName" :value="value" />
  </label>
</template>

<style scoped>
.nr {
  --nr-size: max(var(--tap), calc(var(--h-control) * 0.6));
  display: inline-flex;
  align-items: center;
  gap: var(--sp-3);
  min-width: var(--tap);
  min-height: max(var(--tap), var(--nr-size));
  cursor: pointer;
  color: var(--text);
}
.nr-control {
  position: relative;
  flex: none;
  display: inline-grid;
  place-items: center;
  width: var(--nr-size);
  height: var(--nr-size);
  border-radius: var(--r-pill);
  color: var(--link);
  background: var(--surface);
  box-shadow: var(--elev-1), var(--ring-control);
  transition:
    box-shadow var(--dur),
    transform var(--dur-spring) var(--ease-spring),
    background var(--dur);
}
.nr-dot {
  width: 46%;
  height: 46%;
  border-radius: var(--r-pill);
  color: var(--link-strong);
  background: currentColor;
  transform: scale(0);
  opacity: 0;
  transition:
    transform var(--dur-spring) var(--ease-spring),
    opacity var(--dur);
}
.nr:hover .nr-control:not(:disabled) {
  transform: translateY(calc(var(--sp-1) * -0.25));
  box-shadow: var(--elev-2), var(--ring-control);
}
.nr:active .nr-control:not(:disabled) {
  transform: scale(var(--press-scale));
  box-shadow: var(--inset), var(--ring-control);
}
.nr.is-selected .nr-control {
  box-shadow: var(--inset), var(--ring-control);
  background: color-mix(in srgb, var(--primary) 30%, var(--surface));
}
.nr.is-selected .nr-dot {
  transform: scale(1);
  opacity: 1;
}
.nr.is-disabled {
  cursor: not-allowed;
}
.nr.is-disabled .nr-label {
  color: var(--text-3);
}
.nr.is-disabled .nr-control {
  opacity: var(--op-disabled);
  transform: none;
  box-shadow: var(--elev-1), var(--ring-control);
}
.nr.is-disabled.is-selected .nr-control {
  box-shadow: var(--inset), var(--ring-control);
}
.nr .nr-control:focus-visible {
  outline-color: var(--link-strong);
}
.nr-label {
  font-size: var(--fs-md);
  line-height: var(--lh-ui);
  user-select: none;
}
</style>
