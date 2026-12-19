<script setup lang="ts">
import NebulaButton from './NebulaButton.vue'
import NebulaCounterBadge from './NebulaCounterBadge.vue'
import NebulaProvider from './NebulaProvider.vue'

const estados = [
  { id: 'cero', value: 0, locale: 'es' },
  { id: 'uno', value: 1, locale: 'es' },
  { id: 'noventa-nueve', value: 99, locale: 'es' },
  { id: 'cien', value: 100, locale: 'es' },
  { id: 'ingles', value: 3, locale: 'en' },
] as const
</script>

<template>
  <Story id="nebulacounterbadge" title="NebulaCounterBadge">
    <Variant v-for="estado in estados" :id="`nebulacounterbadge-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="estado.locale" />
        <NebulaCounterBadge :value="estado.value">
          <NebulaButton icon="bell" variant="bordered" :label="estado.locale === 'en' ? 'Inbox' : 'Bandeja'" />
        </NebulaCounterBadge>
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
</style>
