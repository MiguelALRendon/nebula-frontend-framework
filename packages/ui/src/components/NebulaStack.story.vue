<script setup lang="ts">
import NebulaDivider from './NebulaDivider.vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaStack from './NebulaStack.vue'

const casos = [
  { id: 'gap-2', direction: 'vertical', gap: 2, wrap: false },
  { id: 'gap-4', direction: 'vertical', gap: 4, wrap: false },
  { id: 'gap-6', direction: 'vertical', gap: 6, wrap: false },
  { id: 'horizontal', direction: 'horizontal', gap: 4, wrap: false },
  { id: 'envuelto', direction: 'horizontal', gap: 3, wrap: true },
  { id: 'con-separador', direction: 'horizontal', gap: 4, wrap: false },
  { id: 'largo', direction: 'vertical', gap: 4, wrap: false },
] as const
const items = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis']
const itemsOf = (id: string) => (id === 'largo' ? [largo, 'Corto'] : id === 'horizontal' ? items.slice(0, 3) : items)
const largo = 'Elementomuylargosinespacios'.repeat(10)
</script>

<template>
  <Story id="nebulastack" title="NebulaStack">
    <Variant v-for="caso in casos" :id="`nebulastack-${caso.id}`" :key="caso.id" :title="caso.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <NebulaStack v-if="caso.id === 'con-separador'" direction="horizontal" :gap="4">
          <span class="item">Uno</span>
          <NebulaDivider orientation="vertical" />
          <span class="item">Dos</span>
        </NebulaStack>
        <NebulaStack v-else :direction="caso.direction" :gap="caso.gap" :wrap="caso.wrap" align="start">
          <span v-for="item in itemsOf(caso.id)" :key="item" class="item">{{ item }}</span>
        </NebulaStack>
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
