<script setup lang="ts">
import NebulaDivider from './NebulaDivider.vue'
import NebulaProvider from './NebulaProvider.vue'

const largo = 'Etiquetamuylargasinespacios'.repeat(12)
const casos = [
  { id: 'horizontal', orientation: 'horizontal', label: '' },
  { id: 'horizontal-etiqueta', orientation: 'horizontal', label: 'O continúa con' },
  { id: 'vertical', orientation: 'vertical', label: '' },
  { id: 'vertical-etiqueta', orientation: 'vertical', label: 'Ahora' },
  { id: 'largo', orientation: 'horizontal', label: largo },
] as const
</script>

<template>
  <Story id="nebuladivider" title="NebulaDivider">
    <Variant v-for="caso in casos" :id="`nebuladivider-${caso.id}`" :key="caso.id" :title="caso.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <p class="text">Texto antes</p>
        <div v-if="caso.orientation === 'vertical'" class="row">
          <span class="text">Izquierda</span>
          <NebulaDivider orientation="vertical" :label="caso.label" />
          <span class="text">Derecha</span>
        </div>
        <NebulaDivider v-else :label="caso.label" />
        <p class="text">Texto después</p>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 32rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.row {
  display: flex;
  align-items: stretch;
  min-height: var(--sp-9);
}
.text {
  margin: 0;
}
</style>
