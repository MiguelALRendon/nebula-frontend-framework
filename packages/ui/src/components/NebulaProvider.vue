<script setup lang="ts">
import { watchEffect } from 'vue'
import { applyDensity, density, type DensityMode } from '../stores/density'
import { setLocale, type NebulaLocale } from '../utils/i18n'
import { setRegion } from '../utils/region'
import GlassMenu from './GlassMenu.vue'
import ToastHost from './ToastHost.vue'
import TooltipHost from './TooltipHost.vue'

/* Monta una sola vez los servicios flotantes (menús, notificaciones, tooltips), el filtro «gooey» del isotipo
   y, opcionalmente, el fondo ambiental. Colócalo una vez en la raíz de la aplicación. */
const props = withDefaults(defineProps<{ ambient?: boolean; density?: DensityMode; locale?: NebulaLocale; region?: string }>(), { ambient: true })

watchEffect(() => {
  if (props.density === undefined) return
  density.mode = props.density
  applyDensity()
})

watchEffect(() => {
  if (props.locale !== undefined) setLocale(props.locale)
})

watchEffect(() => {
  if (props.region !== undefined) setRegion(props.region)
})
</script>

<template>
  <div v-if="ambient" class="ambient" aria-hidden="true"><i /><i /><i /></div>
  <svg width="0" height="0" style="position: absolute" aria-hidden="true">
    <defs>
      <filter id="nebula-goo">
        <feGaussianBlur in="SourceGraphic" stdDeviation="2.6" result="b" />
        <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
      </filter>
    </defs>
  </svg>
  <slot />
  <GlassMenu /><ToastHost /><TooltipHost />
</template>
