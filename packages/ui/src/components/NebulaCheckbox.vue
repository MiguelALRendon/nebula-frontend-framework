<script setup lang="ts">
import NebulaIcon from './NebulaIcon.vue'
defineProps<{ modelValue: boolean; label: string; indeterminate?: boolean; disabled?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [v: boolean] }>()
</script>

<template>
  <button
    class="cb"
    type="button"
    role="checkbox"
    :aria-checked="indeterminate ? 'mixed' : modelValue"
    :aria-label="label"
    :disabled="disabled"
    :class="{ on: modelValue || indeterminate }"
    @click.stop="emit('update:modelValue', !modelValue)"
  >
    <NebulaIcon v-if="indeterminate" name="minus" :size="15" :stroke="3" />
    <NebulaIcon v-else-if="modelValue" name="check" :size="15" :stroke="3" class="tick" />
  </button>
</template>

<style scoped>
.cb {
  width: var(--check-size);
  height: var(--check-size);
  min-width: var(--tap);
  min-height: var(--tap);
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
.cb:hover:not(:disabled) {
  transform: translateY(var(--lift-sm));
  box-shadow: var(--elev-2), var(--ring-primary);
}
.cb:active:not(:disabled) {
  transform: scale(var(--press-scale));
  box-shadow: var(--inset), var(--ring-primary);
}
.cb.on {
  box-shadow: var(--inset), var(--ring-primary);
  background: color-mix(in srgb, var(--primary) 30%, var(--surface));
}
.cb:disabled {
  opacity: var(--op-disabled);
  cursor: not-allowed;
  transform: none;
}
.tick {
  animation: pop var(--dur-lift) var(--ease-spring);
}
</style>
