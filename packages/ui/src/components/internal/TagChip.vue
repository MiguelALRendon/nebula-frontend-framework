<script setup lang="ts">
import NebulaIcon from '../NebulaIcon.vue'

withDefaults(
  defineProps<{
    label: string
    removeLabel: string
    disabled?: boolean
    as?: 'li' | 'span'
    tinted?: boolean
    variant?: 'filter' | 'tone'
    removable?: boolean
    iconSize?: number
    iconStroke?: number
  }>(),
  { as: 'li', iconSize: 14, iconStroke: undefined, removable: true },
)
const emit = defineEmits<{ remove: []; keydown: [event: KeyboardEvent] }>()
</script>

<template>
  <component
    :is="as"
    class="tag-chip"
    :class="{ 'is-disabled': disabled, 'is-tinted': tinted, 'is-filter': variant === 'filter', 'is-tone': variant === 'tone' }"
  >
    <slot
      ><span class="tag-chip-text">{{ label }}</span></slot
    >
    <button
      v-if="removable"
      class="tag-chip-remove"
      type="button"
      :aria-label="removeLabel"
      :disabled="disabled"
      @click.stop="emit('remove')"
      @keydown="emit('keydown', $event)"
    >
      <NebulaIcon name="close" :size="iconSize" :stroke="iconStroke" />
    </button>
  </component>
</template>

<style scoped>
.tag-chip {
  max-width: 100%;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  min-height: var(--h-control-sm);
  padding: 0 var(--sp-1) 0 var(--sp-3);
  border-radius: var(--r-pill);
  color: var(--link);
  background: var(--card-sunken);
  box-shadow: var(--ring-control);
}
.tag-chip-text {
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  color: var(--text);
}
.tag-chip-remove {
  flex: none;
  display: inline-grid;
  place-items: center;
  min-width: var(--tap);
  min-height: var(--tap);
  border-radius: var(--r-pill);
  color: var(--text);
  transition: box-shadow var(--dur);
}
.tag-chip-remove:hover:not(:disabled) {
  box-shadow: var(--elev-1);
}
.tag-chip-remove:focus-visible {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
.tag-chip.is-disabled {
  box-shadow: none;
}
.tag-chip.is-disabled .tag-chip-text {
  color: var(--text-2);
}
.tag-chip.is-disabled .tag-chip-remove {
  opacity: var(--op-disabled);
}
.tag-chip.is-tinted {
  min-width: 0;
  max-width: 100%;
  min-height: auto;
  gap: var(--sp-2);
  padding: var(--sp-1) var(--sp-2) var(--sp-1) var(--sp-1);
  color: inherit;
  background: var(--primary-tint);
  box-shadow: none;
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  animation: pop var(--dur-spring) var(--ease-spring);
}
.tag-chip.is-tinted:not(:has(.avatar)) {
  padding-left: var(--sp-3);
}
.tag-chip.is-tinted .tag-chip-remove {
  flex: none;
  width: var(--tap);
  height: var(--tap);
  display: grid;
  border-radius: 50%;
  color: var(--text-2);
  transition: none;
}
.tag-chip.is-tinted .tag-chip-remove:hover {
  background: var(--glass-hover);
  color: var(--error-ic);
  box-shadow: none;
}
.tag-chip.is-filter {
  gap: var(--sp-2);
  max-width: 100%;
  padding: var(--sp-1) var(--sp-1) var(--sp-1) var(--sp-3);
  color: var(--text);
  background: var(--card);
  box-shadow: var(--card-shadow);
  font-size: var(--fs-sm);
}
.tag-chip.is-filter .tag-chip-text {
  min-width: 0;
  overflow-wrap: anywhere;
  font-weight: inherit;
}
.tag-chip.is-filter .tag-chip-remove {
  flex: none;
  width: var(--tap);
  height: var(--tap);
  background: var(--surface);
  box-shadow: var(--elev-1), var(--ring-primary);
}
.tag-chip.is-filter .tag-chip-remove:hover:not(:disabled) {
  box-shadow: var(--elev-2), var(--ring-primary);
}
.tag-chip.is-filter .tag-chip-remove:active:not(:disabled) {
  box-shadow: var(--inset), var(--ring-primary);
}
.tag-chip.is-tone {
  gap: 0;
  padding: 0 var(--sp-1) 0 0;
  color: var(--tone-fg);
  background: var(--tone-bg);
  box-shadow: var(--ring-control), var(--elev-1);
}
.tag-chip.is-tone.selected {
  box-shadow: var(--ring-control), var(--inset);
}
.tag-chip.is-tone:not(:has(.tag-chip-remove)) {
  padding-right: 0;
}
.tag-chip.is-tone .tag-chip-remove {
  color: var(--tone-fg);
}
.tag-chip.is-tone .tag-chip-remove:focus-visible {
  outline-offset: calc(var(--focus-w) * -1);
}
.tag-chip.is-tone.is-disabled {
  opacity: var(--op-disabled);
  box-shadow: var(--ring-control);
}
.tag-chip.is-tone.is-disabled .tag-chip-remove {
  opacity: 1;
}
</style>
