<script setup lang="ts">
import GlassMenu from './GlassMenu.vue'
import ToastHost from './ToastHost.vue'
import TooltipHost from './TooltipHost.vue'

/* Monta una sola vez los servicios flotantes (menús, notificaciones, tooltips), el filtro «gooey» del isotipo
   y, opcionalmente, el fondo ambiental. Colócalo una vez en la raíz de la aplicación. */
withDefaults(defineProps<{ ambient?: boolean }>(), { ambient: true })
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
