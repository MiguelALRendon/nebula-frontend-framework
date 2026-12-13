<script setup lang="ts">
import NIcon from './NIcon.vue'
defineProps<{ modelValue: boolean; label: string; indeterminate?: boolean }>()
defineEmits<{ 'update:modelValue': [v: boolean] }>()
</script>

<template>
  <button
    class="cb"
    type="button"
    role="checkbox"
    :aria-checked="indeterminate ? 'mixed' : modelValue"
    :aria-label="label"
    :class="{ on: modelValue || indeterminate }"
    @click.stop="$emit('update:modelValue', !modelValue)"
  >
    <NIcon v-if="indeterminate" name="minus" :size="15" :stroke="3" />
    <NIcon v-else-if="modelValue" name="check" :size="15" :stroke="3" class="tick" />
  </button>
</template>

<style scoped>
.cb {
  width: 26px;
  height: 26px;
  border-radius: calc(var(--r-sm) * 0.65);
  display: inline-grid;
  place-items: center;
  background: var(--surface);
  box-shadow: var(--elev-1), var(--ring-primary);
  color: var(--link-strong);
  transition:
    box-shadow var(--dur),
    transform var(--dur-spring) var(--ease-spring),
    background var(--dur);
  flex: none;
}
[data-theme='dark'] .cb {
  color: var(--p-300);
}
.cb:hover {
  transform: translateY(-1px);
  box-shadow: var(--elev-2), var(--ring-primary);
}
.cb:active {
  transform: scale(0.92);
  box-shadow: var(--inset), var(--ring-primary);
}
.cb.on {
  box-shadow: var(--inset), var(--ring-primary);
  background: color-mix(in srgb, var(--primary) 30%, var(--surface));
}
.tick {
  animation: pop var(--dur-lift) var(--ease-spring);
}
</style>
