<script setup lang="ts">
import NIcon from '../NIcon.vue'

defineProps<{ label: string; removeLabel: string; disabled?: boolean }>()
const emit = defineEmits<{ remove: []; keydown: [event: KeyboardEvent] }>()
</script>

<template>
  <li class="tag-chip" :class="{ 'is-disabled': disabled }">
    <span class="tag-chip-text">{{ label }}</span>
    <button
      class="tag-chip-remove"
      type="button"
      :aria-label="removeLabel"
      :disabled="disabled"
      @click.stop="emit('remove')"
      @keydown="emit('keydown', $event)"
    >
      <NIcon name="close" :size="14" />
    </button>
  </li>
</template>

<style scoped>
.tag-chip { display: inline-flex; align-items: center; gap: var(--sp-1); min-height: var(--h-control-sm); padding: 0 var(--sp-1) 0 var(--sp-3); border-radius: var(--r-pill); color: var(--link); background: var(--card-sunken); box-shadow: var(--ring-control); }
.tag-chip-text { font-size: var(--fs-sm); font-weight: var(--fw-medium); color: var(--text); }
.tag-chip-remove { display: inline-grid; place-items: center; min-width: var(--tap); min-height: var(--tap); border-radius: var(--r-pill); color: var(--text); transition: box-shadow var(--dur); }
.tag-chip-remove:hover:not(:disabled) { box-shadow: var(--elev-1); }
.tag-chip-remove:focus-visible { outline: var(--focus-w) solid var(--focus); outline-offset: var(--focus-off); }
.tag-chip.is-disabled { box-shadow: none; }
.tag-chip.is-disabled .tag-chip-text { color: var(--text-2); }
.tag-chip.is-disabled .tag-chip-remove { opacity: var(--op-disabled); }
</style>
