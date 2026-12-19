<script setup lang="ts">
import NebulaButton from './NebulaButton.vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaResult from './NebulaResult.vue'

const estados = [
  { id: 'success', variant: 'success', locale: 'es' },
  { id: '403', variant: '403', locale: 'es' },
  { id: '404', variant: '404', locale: 'es' },
  { id: '500', variant: '500', locale: 'es' },
  { id: 'offline', variant: 'offline', locale: 'es' },
  { id: 'ingles', variant: '403', locale: 'en' },
] as const
</script>

<template>
  <Story id="nebularesult" title="NebulaResult">
    <Variant v-for="estado in estados" :id="`nebularesult-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="estado.locale" />
        <NebulaResult :variant="estado.variant">
          <template #actions>
            <NebulaButton size="sm">{{ estado.locale === 'en' ? 'Go home' : 'Volver al inicio' }}</NebulaButton>
          </template>
        </NebulaResult>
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
</style>
