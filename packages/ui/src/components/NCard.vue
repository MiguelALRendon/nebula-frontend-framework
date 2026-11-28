<script setup lang="ts">
/* Contenedor agrupador (§9.4): tarjeta plana (sombra perimetral, radio uniforme) o contenedor simple. */
withDefaults(defineProps<{ title?: string; variant?: 'card' | 'simple'; padded?: boolean; columns?: 1 | 2 | 3; flush?: boolean }>(), { variant: 'card', padded: true, columns: 1 })
</script>

<template>
  <section class="group" :class="[variant, { padded, flush }]" :style="{ '--cols': columns }">
    <header v-if="title || $slots.head" class="g-head">
      <h3 v-if="title">{{ title }}</h3>
      <div v-if="$slots.head" class="g-tools"><slot name="head" /></div>
    </header>
    <div class="g-body"><slot /></div>
  </section>
</template>

<style scoped>
.group { container-type: inline-size; min-width: 0; }
.card { background: var(--card); border-radius: var(--r-card); box-shadow: var(--card-shadow); }
.padded.card, .padded.simple { padding: var(--sp-6); }
.flush { padding: 0 !important; overflow: hidden; }
.flush .g-head { padding: var(--sp-6) var(--sp-6) var(--sp-3); }
.g-head { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-3); margin-bottom: var(--sp-5); min-height: 36px; }
.g-head h3 { font-size: var(--fs-lg); }
.g-tools { display: flex; align-items: center; gap: var(--sp-2); }
.g-body { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: var(--sp-5) var(--sp-6); align-items: start; }
.flush .g-body { display: block; }
/* Distribución dinámica según el espacio disponible */
@container (max-width: 720px) { .g-body { grid-template-columns: repeat(min(var(--cols), 2), minmax(0, 1fr)); } }
@container (max-width: 460px) { .g-body { grid-template-columns: minmax(0, 1fr); } }
.g-body > :deep(.span-all) { grid-column: 1 / -1; }
</style>
