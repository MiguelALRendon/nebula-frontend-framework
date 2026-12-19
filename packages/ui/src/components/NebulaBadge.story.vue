<script setup lang="ts">
import NebulaBadge from './NebulaBadge.vue'
import { NEBULA_TONES } from '../utils/tones'
const estados = ['tonos', 'estados', 'pequeno', 'numero']
const sub = ['aprobado', 'por-vencer', 'rechazado', 'borrador']
</script>

<template>
  <Story id="nebulabadge" title="NebulaBadge">
    <Variant v-for="estado in estados" :id="`nebulabadge-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <div class="story-row">
          <template v-if="estado === 'tonos'"><NebulaBadge v-for="tone in NEBULA_TONES" :key="tone" :tone="tone">Estado</NebulaBadge></template>
          <template v-else-if="estado === 'estados'"><NebulaBadge v-for="s in sub" :key="s" :status="s" /></template>
          <template v-else-if="estado === 'pequeno'"><NebulaBadge v-for="tone in NEBULA_TONES" :key="tone" :tone="tone" size="sm">Chico</NebulaBadge></template>
          <template v-else><NebulaBadge tone="success">+12 %</NebulaBadge><NebulaBadge tone="error">−1 204,50</NebulaBadge></template>
        </div>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--sp-4);
  width: min(100vw, 32rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
  overflow-wrap: anywhere;
}
.story-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--sp-4);
}
</style>
