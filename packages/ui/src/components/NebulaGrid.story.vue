<script setup lang="ts">
import NebulaGrid from './NebulaGrid.vue'
import NebulaProvider from './NebulaProvider.vue'

const casos = [
  { id: 'una', columns: 1, gap: 4, min: '' },
  { id: 'tres', columns: 3, gap: 4, min: '' },
  { id: 'gap-2', columns: 3, gap: 2, min: '' },
  { id: 'gap-6', columns: 3, gap: 6, min: '' },
  { id: 'auto', columns: 1, gap: 4, min: '8rem' },
  { id: 'palabras', columns: 3, gap: 4, min: '' },
  { id: 'largo', columns: 2, gap: 4, min: '' },
] as const
const items = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete']
const palabras = ['Ingresos', 'Egresos', 'Pendientes', 'Aprobados', 'Rechazados', 'Archivados']
const largo = 'Celdamuylargasinespacios'.repeat(10)
</script>

<template>
  <Story id="nebulagrid" title="NebulaGrid">
    <Variant v-for="caso in casos" :id="`nebulagrid-${caso.id}`" :key="caso.id" :title="caso.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <NebulaGrid :columns="caso.columns" :gap="caso.gap" :min-item-width="caso.min || undefined">
          <span v-for="item in caso.id === 'largo' ? [largo, 'Corta'] : caso.id === 'palabras' ? palabras : items" :key="item" class="item">{{ item }}</span>
        </NebulaGrid>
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
.item {
  padding: var(--sp-2) var(--sp-3);
  border-radius: var(--r-sm);
  background: var(--glass-hover);
}
</style>
