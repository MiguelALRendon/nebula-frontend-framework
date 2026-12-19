<script setup lang="ts">
defineProps<{ modelValue: boolean; label: string; disabled?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [v: boolean] }>()
</script>

<template>
  <button
    class="sw"
    role="switch"
    type="button"
    :aria-checked="modelValue"
    :aria-label="label"
    :disabled="disabled"
    :class="{ on: modelValue }"
    @click="emit('update:modelValue', !modelValue)"
  >
    <span class="knob" />
  </button>
</template>

<style scoped>
.sw {
  position: relative;
  --inset-knob: calc(var(--sw-h) * 0.1);
  --knob: calc(var(--sw-h) * 0.8);
  width: var(--sw-w);
  min-width: var(--tap);
  height: var(--sw-h);
  min-height: var(--tap);
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: var(--inset);
  transition:
    background var(--dur),
    box-shadow var(--dur);
  flex: none;
}
.sw.on {
  background: color-mix(in srgb, var(--primary) 38%, var(--surface));
}
.knob {
  position: absolute;
  top: var(--inset-knob);
  left: var(--inset-knob);
  width: var(--knob);
  height: var(--knob);
  border-radius: 50%;
  background: var(--surface);
  box-shadow: var(--elev-2);
  transition:
    transform var(--dur-swing) var(--ease-spring),
    background var(--dur);
}
.sw:active .knob {
  width: var(--sw-h);
}
.on .knob {
  transform: translateX(calc(var(--sw-w) - var(--sw-h)));
  background: var(--filled-bg);
}
.on:active .knob {
  transform: translateX(calc(var(--sw-w) - var(--sw-h) * 1.2));
}
.sw:disabled {
  opacity: var(--op-disabled);
  cursor: not-allowed;
}
</style>
