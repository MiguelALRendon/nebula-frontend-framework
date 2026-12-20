<script setup lang="ts">
import { computed, useSlots } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import NebulaLoader from './NebulaLoader.vue'
import { useI18n } from '../utils/i18n'
import type { IconName } from '../icons/index'

const props = withDefaults(
  defineProps<{
    variant?: 'filled' | 'bordered'
    icon?: IconName
    label?: string
    size?: 'sm' | 'md' | 'lg'
    loading?: boolean
    disabled?: boolean
    danger?: boolean
    type?: 'button' | 'submit'
    iconFilled?: boolean
  }>(),
  { variant: 'filled', size: 'md', type: 'button' },
)

const i18n = useI18n()
const slots = useSlots()
const iconOnly = computed(() => !!props.icon && !slots.default)
const iconSize = computed(() => ({ sm: 16, md: 19, lg: 22 })[props.size])
</script>

<template>
  <button
    class="btn"
    :class="[`v-${variant}`, `s-${size}`, { round: iconOnly, danger, loading }]"
    :type="type"
    :disabled="disabled || loading"
    :aria-label="iconOnly ? label : undefined"
    :aria-busy="loading || undefined"
  >
    <NebulaLoader v-if="loading" :size="iconOnly ? iconSize + 6 : 24" :label="i18n.t('nebula.button.loading')" class="btn-loader" />
    <NebulaIcon v-else-if="icon" :name="icon" :size="iconSize" :filled="iconFilled" class="btn-icon" />
    <span v-if="!iconOnly" class="btn-label"><slot /></span>
  </button>
</template>

<style scoped>
.btn {
  --h: var(--h-control);
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-2);
  height: var(--h);
  min-width: var(--h);
  padding: 0 calc(var(--h) * 0.5);
  border-radius: var(--r-pill);
  font-weight: var(--fw-medium);
  font-size: var(--fs-md);
  white-space: nowrap;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  color: var(--text);
  background: var(--surface);
  box-shadow: var(--elev-2);
  transition:
    box-shadow var(--dur) var(--ease-out),
    transform var(--dur-lift) var(--ease-spring),
    background var(--dur),
    color var(--dur);
}
.btn.s-sm {
  --h: var(--h-control-sm);
  font-size: var(--fs-sm);
}
.btn.s-lg {
  --h: var(--h-control-lg);
  font-size: var(--fs-lg);
}
.btn.round {
  padding: 0;
  width: var(--h);
}
.btn:has(.btn-icon):not(.round) {
  padding-left: calc(var(--h) * 0.38);
}

.v-filled {
  background: var(--filled-bg);
  color: var(--text-on-primary);
  box-shadow: var(--filled-shadow);
}
.v-filled.danger {
  background: var(--filled-danger-bg);
  color: var(--text-on-danger);
}
.v-filled:not(.danger) {
  box-shadow: var(--filled-shadow), var(--ring-primary);
}
.v-bordered {
  color: var(--link-strong);
  box-shadow: var(--elev-1), var(--ring-primary);
}
.v-bordered.danger {
  color: var(--danger-text);
  box-shadow: var(--elev-1), var(--ring-error);
}

.btn:hover:not(:disabled),
.btn.f-hover {
  transform: translateY(var(--lift));
  box-shadow: var(--elev-2-hover);
}
.v-filled:hover:not(:disabled),
.v-filled.f-hover {
  box-shadow: var(--filled-shadow-hover);
  filter: brightness(1.05) saturate(1.05);
}
.v-filled:not(.danger):hover:not(:disabled),
.v-filled:not(.danger).f-hover {
  box-shadow: var(--filled-shadow-hover), var(--ring-primary);
}
.v-bordered:hover:not(:disabled),
.v-bordered.f-hover {
  box-shadow: var(--elev-2-hover), var(--ring-primary);
}
.btn:active:not(:disabled),
.btn.f-pressed {
  transform: translateY(var(--sink)) scale(var(--press-scale-soft));
  box-shadow: var(--inset-deep);
  transition-duration: var(--dur-press);
  filter: none;
}
.v-filled:active:not(:disabled),
.v-filled.f-pressed {
  box-shadow: var(--filled-inset);
}
.v-filled:not(.danger):active:not(:disabled),
.v-filled:not(.danger).f-pressed {
  box-shadow: var(--filled-inset), var(--ring-primary);
}
.v-bordered:active:not(:disabled),
.v-bordered.f-pressed {
  box-shadow: var(--inset-deep), var(--ring-primary);
}
.btn:focus-visible,
.btn.f-focus {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
.btn.round:focus-visible:not(:active),
.btn.round.f-focus {
  box-shadow: none;
}
.btn.round:not(.danger):focus-visible:not(:active),
.btn.round:not(.danger).f-focus {
  box-shadow: var(--ring-primary);
}
.btn.v-bordered.danger.round:focus-visible:not(:active),
.btn.v-bordered.danger.round.f-focus {
  box-shadow: var(--ring-error);
}
.btn:disabled:not(.loading) {
  opacity: var(--op-disabled);
  cursor: not-allowed;
  box-shadow: var(--elev-1);
  transform: none;
  filter: grayscale(var(--gray-disabled));
}
.btn.loading {
  cursor: progress;
  box-shadow: var(--inset);
  transform: none;
}
.v-filled.loading {
  box-shadow: var(--filled-inset);
}
.v-filled:not(.danger).loading {
  box-shadow: var(--filled-inset), var(--ring-primary);
}
.btn-icon {
  transition: transform var(--dur-swing) var(--ease-spring);
}
.btn:hover:not(:disabled) .btn-icon {
  transform: scale(var(--hover-scale)) rotate(var(--tilt));
}
.btn-loader {
  margin: 0 calc(var(--sp-1) / -2);
}
.v-filled .btn-loader {
  filter: brightness(0.35) saturate(0.4);
}
</style>
