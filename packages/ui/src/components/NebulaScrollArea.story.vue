<script setup lang="ts">
import NebulaProvider from './NebulaProvider.vue'
import NebulaScrollArea from './NebulaScrollArea.vue'

const rows = Array.from({ length: 50 }, (_, index) => `Fila ${index + 1}`)
const columns = Array.from({ length: 24 }, (_, index) => `Columna ${index + 1}`)
const largo = 'Filamuylargasinespacios'.repeat(14)
const casos = [
  { id: 'sin-desbordamiento', axis: 'y' },
  { id: 'vertical', axis: 'y' },
  { id: 'horizontal', axis: 'x' },
  { id: 'ambos', axis: 'both' },
  { id: 'largo', axis: 'y' },
] as const
</script>

<template>
  <Story id="nebulascrollarea" title="NebulaScrollArea">
    <Variant v-for="caso in casos" :id="`nebulascrollarea-${caso.id}`" :key="caso.id" :title="caso.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <NebulaScrollArea :axis="caso.axis" :max-height="caso.id === 'sin-desbordamiento' ? undefined : '12rem'" label="Lista de ejemplo">
          <p v-if="caso.id === 'sin-desbordamiento'" class="row">Pocas filas, sin desbordamiento.</p>
          <p v-else-if="caso.id === 'largo'" class="row">{{ largo }}</p>
          <p v-else-if="caso.axis === 'x'" class="row wide">
            <span v-for="column in columns" :key="column" class="cell">{{ column }}</span>
          </p>
          <template v-else>
            <p v-for="row in rows" :key="row" class="row" :class="{ wide: caso.axis === 'both' }">{{ row }}</p>
          </template>
        </NebulaScrollArea>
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
  margin: 0;
  padding: var(--sp-2) 0;
  overflow-wrap: anywhere;
}
.wide {
  display: flex;
  gap: var(--sp-3);
  width: max-content;
}
.cell {
  white-space: nowrap;
}
</style>
