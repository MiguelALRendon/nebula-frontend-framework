<script setup lang="ts">
import { computed } from 'vue'
import NebulaCheckbox from './NebulaCheckbox.vue'
import { useI18n } from '../utils/i18n'
import { allState, toggleAll, toggleValue, type ChoiceValue, type NebulaCheckboxOption } from '../utils/choice'

const props = withDefaults(
  defineProps<{
    legend: string
    options: NebulaCheckboxOption[]
    modelValue?: ChoiceValue[]
    selectAll?: boolean
    disabled?: boolean
  }>(),
  { selectAll: true, modelValue: () => [] },
)
const emit = defineEmits<{ 'update:modelValue': [v: ChoiceValue[]] }>()

const i18n = useI18n()
const state = computed(() => allState(props.modelValue, props.options, props.disabled === true))
const countText = computed(() => i18n.t('nebula.checkboxgroup.count', { n: state.value.count, m: new Set(props.options.map((option) => option.value)).size }))

const isDisabled = (option: NebulaCheckboxOption): boolean => props.disabled === true || option.disabled === true
const onToggle = (option: NebulaCheckboxOption, on: boolean): void => emit('update:modelValue', toggleValue(props.modelValue, option.value, on))
const onToggleAll = (on: boolean): void => emit('update:modelValue', toggleAll(props.modelValue, state.value, on))
</script>

<template>
  <fieldset class="cg" :class="{ 'is-disabled': disabled }">
    <legend class="cg-legend">{{ legend }}</legend>
    <div class="cg-items">
      <label v-if="selectAll" class="cg-row cg-all" :class="{ 'is-disabled': state.enabled.length === 0 }">
        <NebulaCheckbox
          :model-value="state.checked"
          :indeterminate="state.mixed"
          :label="i18n.t('nebula.checkboxgroup.selectAll')"
          :disabled="state.enabled.length === 0"
          @update:model-value="onToggleAll"
        />
        <span class="cg-text">{{ i18n.t('nebula.checkboxgroup.selectAll') }}</span>
      </label>
      <label v-for="option in options" :key="option.value" class="cg-row" :class="{ 'is-disabled': isDisabled(option) }">
        <NebulaCheckbox
          :model-value="modelValue.includes(option.value)"
          :label="option.label"
          :disabled="isDisabled(option)"
          @update:model-value="onToggle(option, $event)"
        />
        <span class="cg-text">{{ option.label }}</span>
      </label>
    </div>
    <p class="cg-count n-num" aria-live="polite">{{ countText }}</p>
  </fieldset>
</template>

<style scoped>
.cg {
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
}
.cg-legend {
  padding: 0;
  margin-bottom: var(--sp-3);
  font-size: var(--fs-md);
  font-weight: var(--fw-medium);
  color: var(--text);
}
.cg-items {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}
.cg-row {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-3);
  min-height: max(var(--tap), calc(var(--h-control) * 0.6));
  min-width: var(--tap);
  cursor: pointer;
  color: var(--text);
}
.cg-all {
  font-weight: var(--fw-medium);
}
.cg-text {
  font-size: var(--fs-md);
  line-height: var(--lh-ui);
  user-select: none;
}
.cg-row.is-disabled {
  cursor: not-allowed;
}
.cg-row.is-disabled .cg-text {
  color: var(--text-3);
}
.cg-row.is-disabled :deep(.cb) {
  opacity: var(--op-disabled);
  cursor: not-allowed;
  box-shadow: var(--elev-1);
  transform: none;
}
.cg-count {
  margin-top: var(--sp-3);
  font-size: var(--fs-sm);
  color: var(--text-2);
  text-align: left;
}
</style>
