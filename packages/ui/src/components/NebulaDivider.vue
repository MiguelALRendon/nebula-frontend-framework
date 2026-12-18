<script setup lang="ts">
import { computed, useId, useSlots } from 'vue'

const props = withDefaults(defineProps<{ orientation?: 'horizontal' | 'vertical'; label?: string }>(), { orientation: 'horizontal' })

const slots = useSlots()
const labelId = useId()
const direction = computed(() => (props.orientation === 'vertical' ? 'vertical' : 'horizontal'))
const labelled = computed(() => Boolean(slots.default) || (typeof props.label === 'string' && props.label.trim() !== ''))
</script>

<template>
  <div class="divider" :class="direction" role="separator" :aria-orientation="direction" :aria-labelledby="labelled ? labelId : undefined">
    <template v-if="labelled">
      <span class="line" aria-hidden="true"></span>
      <span :id="labelId" class="label"
        ><slot>{{ label }}</slot></span
      >
      <span class="line" aria-hidden="true"></span>
    </template>
    <span v-else class="line" aria-hidden="true"></span>
  </div>
</template>

<style scoped>
.divider {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  min-width: 0;
  color: var(--text-2);
}
.divider.horizontal {
  flex-direction: row;
  align-self: stretch;
  margin-block: var(--sp-3);
}
.divider.vertical {
  flex-direction: column;
  align-self: stretch;
  min-height: var(--sp-6);
  margin-inline: var(--sp-3);
}
.line {
  flex: 1;
  background: var(--divider);
}
.horizontal .line {
  height: var(--shell-line);
  min-width: var(--sp-3);
}
.vertical .line {
  width: var(--shell-line);
  min-height: var(--sp-3);
}
.label {
  flex: 0 1 auto;
  min-width: 0;
  max-width: 100%;
  font-size: var(--fs-sm);
  overflow-wrap: anywhere;
  text-align: center;
}
</style>
