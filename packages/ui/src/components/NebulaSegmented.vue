<script setup lang="ts" generic="T extends string | number = string | number">
import NebulaIcon from './NebulaIcon.vue'
import type { IconName } from '../icons/index'
defineProps<{
  modelValue: T
  options: { value: T; label: string; icon?: IconName; textLabel?: string; disabled?: boolean }[]
  label: string
  variant?: 'bordered'
  disabled?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [v: T] }>()
</script>

<template>
  <div class="seg" :class="variant" role="radiogroup" :aria-label="label" :aria-disabled="disabled || undefined">
    <button
      v-for="o in options"
      :key="o.value"
      type="button"
      role="radio"
      :aria-checked="modelValue === o.value"
      :aria-label="o.label"
      :class="{ on: modelValue === o.value }"
      :disabled="disabled || o.disabled"
      @click="emit('update:modelValue', o.value)"
    >
      <NebulaIcon v-if="o.icon" :name="o.icon" :size="17" :filled="modelValue === o.value" />
      <span v-if="o.textLabel">{{ o.textLabel }}</span>
    </button>
  </div>
</template>

<style scoped>
.seg {
  display: inline-flex;
  padding: var(--sp-1);
  gap: var(--sp-1);
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: var(--inset);
}
.seg.bordered {
  box-shadow: var(--inset), var(--ring-primary);
}
button {
  min-width: var(--h-seg);
  min-height: var(--tap);
  height: var(--h-seg);
  padding: 0 var(--sp-3);
  border-radius: var(--r-pill);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-2);
  font-size: var(--fs-sm);
  font-weight: var(--fw-strong);
  color: var(--text-2);
  transition:
    color var(--dur-spring) var(--ease-spring),
    background-color var(--dur-spring) var(--ease-spring),
    box-shadow var(--dur-spring) var(--ease-spring);
}
button:hover:not(:disabled) {
  color: var(--text);
}
button:disabled {
  opacity: var(--op-disabled);
  cursor: not-allowed;
}
button:focus-visible {
  outline-offset: calc(var(--focus-w) * -1);
  box-shadow: none;
}
button.on {
  background: var(--surface);
  color: var(--link-strong);
  box-shadow: var(--elev-1);
}
button.on:focus-visible {
  outline-color: var(--link-strong);
}
</style>
