<script setup lang="ts">
import { computed, useSlots } from 'vue'
import NIcon from './NIcon.vue'
import NLoader from './NLoader.vue'
import type { IconName } from '../icons/index'

/* Tres geometrías (círculo / cápsula / cápsula+icono) × dos tratamientos (filled / bordered). §10.1 */
const props = withDefaults(defineProps<{
  variant?: 'filled' | 'bordered'
  icon?: IconName
  label?: string // etiqueta accesible para botones solo-icono
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  disabled?: boolean
  danger?: boolean
  type?: 'button' | 'submit'
  forceState?: 'hover' | 'pressed' | 'focus'
  iconFilled?: boolean
}>(), { variant: 'filled', size: 'md', type: 'button' })

const slots = useSlots()
const iconOnly = computed(() => !!props.icon && !slots.default)
const iconSize = computed(() => ({ sm: 16, md: 19, lg: 22 }[props.size]))
</script>

<template>
  <button
    class="btn"
    :class="[`v-${variant}`, `s-${size}`, { round: iconOnly, danger, loading, [`f-${forceState}`]: !!forceState }]"
    :type="type"
    :disabled="disabled || loading"
    :aria-label="iconOnly ? label : undefined"
    :aria-busy="loading || undefined"
  >
    <NLoader v-if="loading" :size="iconOnly ? iconSize + 6 : 24" class="btn-loader" />
    <NIcon v-else-if="icon" :name="icon" :size="iconSize" :filled="iconFilled" class="btn-icon" />
    <span v-if="!iconOnly" class="btn-label"><slot /></span>
  </button>
</template>

<style scoped>
.btn {
  --h: var(--h-control);
  position: relative; display: inline-flex; align-items: center; justify-content: center; gap: var(--sp-2);
  height: var(--h); min-width: var(--h); padding: 0 calc(var(--h) * 0.5); border-radius: var(--r-pill);
  font-weight: 560; font-size: var(--fs-md); white-space: nowrap; user-select: none; -webkit-tap-highlight-color: transparent;
  color: var(--text); background: var(--surface); box-shadow: var(--elev-2);
  transition: box-shadow var(--dur) var(--ease-out), transform 380ms var(--ease-spring), background var(--dur), color var(--dur);
}
.btn.s-sm { --h: var(--h-control-sm); font-size: var(--fs-sm); }
.btn.s-lg { --h: var(--h-control-lg); font-size: var(--fs-lg); }
.btn.round { padding: 0; width: var(--h); }
.btn.v-filled.has-icon { padding-left: 16px; }
.btn:has(.btn-icon):not(.round) { padding-left: calc(var(--h) * 0.38); }

/* Filled */
.v-filled { background: var(--filled-bg); color: var(--text-on-primary); box-shadow: var(--filled-shadow); }
.v-filled.danger { background: linear-gradient(145deg, var(--error-em), hsl(var(--error-h) 70% 46%)); color: #fff; }
/* Bordered: tratamiento secundario, sin relleno dominante */
.v-bordered { color: var(--link); box-shadow: var(--elev-1), inset 0 0 0 1.5px var(--primary-lo); }
.v-bordered.danger { color: var(--error-ic); box-shadow: var(--elev-1), inset 0 0 0 1.5px var(--error-em); }

/* Hover: se eleva y se ilumina */
.btn:hover:not(:disabled), .btn.f-hover { transform: translateY(-2px); box-shadow: var(--elev-2-hover); }
.v-filled:hover:not(:disabled), .v-filled.f-hover { box-shadow: var(--filled-shadow-hover); filter: brightness(1.05) saturate(1.05); }
.v-bordered:hover:not(:disabled), .v-bordered.f-hover { box-shadow: var(--elev-2-hover), inset 0 0 0 1.5px var(--primary-lo); }
/* Pulsación: hundimiento físico */
.btn:active:not(:disabled), .btn.f-pressed { transform: translateY(1px) scale(0.975); box-shadow: var(--inset-deep); transition-duration: 70ms; filter: none; }
.v-filled:active:not(:disabled), .v-filled.f-pressed { box-shadow: var(--filled-inset); }
.v-bordered:active:not(:disabled), .v-bordered.f-pressed { box-shadow: var(--inset-deep), inset 0 0 0 1.5px var(--primary-lo); }
.btn:focus-visible, .btn.f-focus { outline: 2.5px solid var(--focus); outline-offset: 4px; }
.btn:disabled:not(.loading) { opacity: 0.5; cursor: not-allowed; box-shadow: var(--elev-1); transform: none; filter: grayscale(0.6); }
.btn.loading { cursor: progress; box-shadow: var(--inset); transform: none; }
.v-filled.loading { box-shadow: var(--filled-inset); }
.btn-icon { transition: transform 420ms var(--ease-spring); }
.btn:hover:not(:disabled) .btn-icon { transform: scale(1.12) rotate(-4deg); }
.btn-loader { margin: 0 -2px; }
.v-filled .btn-loader { filter: brightness(0.35) saturate(0.4); }
</style>
