<script setup lang="ts">
import NebulaDescriptionList, { type DescriptionItem } from './NebulaDescriptionList.vue'

const items: DescriptionItem[] = [
  { term: 'Cliente', value: 'Comercializadora e Importadora del Norte y del Pacífico Sociedad Anónima' },
  { term: 'Folio', value: 'PEDIDO-2026-000000000000000000000000000000123456' },
  { term: 'Unidades', value: 1200 },
  { term: 'Importe', value: '$12,500.00', numeric: true },
  { term: 'Fecha', value: '13/12/2026' },
  { term: 'Vendedor', value: 'Ana Ruiz' },
]
const estados = [
  { id: 'una', columns: 1 as const },
  { id: 'dos', columns: 2 as const },
  { id: 'tres', columns: 3 as const },
  { id: 'ricos', columns: 2 as const },
]
</script>

<template>
  <Story id="nebuladescriptionlist" title="NebulaDescriptionList">
    <Variant v-for="estado in estados" :id="`nebuladescriptionlist-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <p class="story-title">Pedido</p>
        <NebulaDescriptionList :items="items" :columns="estado.columns">
          <template v-if="estado.id === 'ricos'" #value="{ item }"
            ><strong>{{ item.value }}</strong></template
          >
        </NebulaDescriptionList>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 56rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
