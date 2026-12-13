<script setup lang="ts">
import NIcon from './NIcon.vue'
import type { IconName } from '../icons/index'
defineProps<{
  modelValue: string | number
  options: { value: string | number; label: string; icon?: IconName; textLabel?: string }[]
  label: string
  variant?: 'bordered'
}>()
defineEmits<{ 'update:modelValue': [v: any] }>()
</script>

<template>
  <div class="seg" :class="variant" role="radiogroup" :aria-label="label">
    <button
      v-for="o in options"
      :key="o.value"
      type="button"
      role="radio"
      :aria-checked="modelValue === o.value"
      :aria-label="o.label"
      :class="{ on: modelValue === o.value }"
      @click="$emit('update:modelValue', o.value)"
    >
      <NIcon v-if="o.icon" :name="o.icon" :size="17" :filled="modelValue === o.value" />
      <span v-if="o.textLabel">{{ o.textLabel }}</span>
    </button>
  </div>
</template>

<style scoped>
.seg {
  display: inline-flex;
  padding: 4px;
  gap: 2px;
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: var(--inset);
}
.seg.bordered {
  box-shadow: var(--inset), var(--ring-primary);
}
button {
  min-width: 38px;
  height: 34px;
  padding: 0 12px;
  border-radius: var(--r-pill);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: var(--fs-sm);
  font-weight: var(--fw-strong);
  color: var(--text-2);
  transition: all var(--dur-spring) var(--ease-spring);
}
button:hover {
  color: var(--text);
}
button.on {
  background: var(--surface);
  color: var(--link-strong);
  box-shadow: var(--elev-1);
}
</style>
