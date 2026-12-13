<script setup lang="ts">
import { computed, provide, reactive, ref, useId, useSlots } from 'vue'
import NebulaRadio from './NebulaRadio.vue'
import { RADIO_GROUP, radioTarget, resolveTabStop, type ChoiceValue, type NebulaRadioOption, type RadioEntry } from '../utils/choice'

const props = withDefaults(
  defineProps<{
    legend: string
    modelValue?: ChoiceValue
    options?: NebulaRadioOption[]
    name?: string
    orientation?: 'vertical' | 'horizontal'
    disabled?: boolean
  }>(),
  { orientation: 'vertical' },
)
const emit = defineEmits<{ 'update:modelValue': [v: ChoiceValue] }>()

const root = ref<HTMLElement | null>(null)
const registry = reactive(new Map<string, () => RadioEntry>())
const slots = useSlots()
const entries = computed<RadioEntry[]>(() => {
  if (slots.default || !props.options) return [...registry.values()].map((read) => read())
  return props.options.map((option) => ({ value: option.value, disabled: option.disabled === true || props.disabled === true }))
})
const tabValue = computed(() => resolveTabStop(entries.value, props.modelValue))

provide(RADIO_GROUP, {
  selected: () => props.modelValue,
  disabled: () => props.disabled === true,
  name: () => props.name,
  tabValue: () => tabValue.value,
  select: (value) => emit('update:modelValue', value),
  register: (id, entry) => registry.set(id, entry),
  unregister: (id) => registry.delete(id),
})

const legendId = useId()

function onKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  const radios = [...(root.value?.querySelectorAll<HTMLButtonElement>('[role="radio"]') ?? [])].filter((radio) => !radio.disabled)
  const active = (event.target as HTMLElement).closest<HTMLButtonElement>('[role="radio"]')
  const index = radioTarget(event.key, radios.length, active ? radios.indexOf(active) : -1)
  if (index < 0) return
  event.preventDefault()
  radios[index].focus()
  radios[index].click()
}
</script>

<template>
  <fieldset
    ref="root"
    class="ng"
    :class="[`is-${orientation}`, { 'is-disabled': disabled }]"
    role="radiogroup"
    :aria-labelledby="legendId"
    :aria-orientation="orientation"
    :aria-disabled="disabled || undefined"
    @keydown="onKeydown"
  >
    <legend :id="legendId" class="ng-legend">{{ legend }}</legend>
    <div class="ng-items">
      <slot>
        <NebulaRadio v-for="option in options" :key="option.value" :value="option.value" :label="option.label" :disabled="option.disabled" />
      </slot>
    </div>
  </fieldset>
</template>

<style scoped>
.ng {
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
}
.ng-legend {
  padding: 0;
  margin-bottom: var(--sp-3);
  font-size: var(--fs-md);
  font-weight: var(--fw-medium);
  color: var(--text);
}
.ng-items {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}
.ng.is-horizontal .ng-items {
  flex-direction: row;
  flex-wrap: wrap;
  gap: var(--sp-2) var(--sp-5);
}
</style>
