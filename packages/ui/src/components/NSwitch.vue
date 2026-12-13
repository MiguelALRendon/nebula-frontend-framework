<script setup lang="ts">
defineProps<{ modelValue: boolean; label: string; disabled?: boolean }>()
defineEmits<{ 'update:modelValue': [v: boolean] }>()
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
    @click="$emit('update:modelValue', !modelValue)"
  >
    <span class="knob" />
  </button>
</template>

<style scoped>
.sw {
  position: relative;
  width: 56px;
  height: 32px;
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
  top: 3px;
  left: 3px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--surface);
  box-shadow: var(--elev-2);
  transition:
    transform var(--dur-swing) var(--ease-spring),
    background var(--dur);
}
.sw:active .knob {
  width: 32px;
}
.on .knob {
  transform: translateX(24px);
  background: var(--filled-bg);
}
.on:active .knob {
  transform: translateX(18px);
}
.sw:disabled {
  opacity: var(--op-disabled);
  cursor: not-allowed;
}
</style>
