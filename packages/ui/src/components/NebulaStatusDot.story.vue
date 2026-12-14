<script setup lang="ts">
import NebulaStatusDot from './NebulaStatusDot.vue'
import NebulaProvider from './NebulaProvider.vue'

const estados = [
  { id: 'en-linea', substate: 'en-linea', locale: 'es', label: undefined },
  { id: 'ocupado', substate: 'ocupado', locale: 'es', label: undefined },
  { id: 'desconectado', substate: 'desconectado', locale: 'es', label: undefined },
  { id: 'largo', substate: 'ocupado', locale: 'es', label: 'Desincronizacionmasivadecomprobantesfiscales'.repeat(2) },
  { id: 'ingles', substate: 'en-linea', locale: 'en', label: undefined },
] as const
</script>

<template>
  <Story id="nebulastatusdot" title="NebulaStatusDot">
    <Variant v-for="estado in estados" :id="`nebulastatusdot-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="estado.locale" />
        <NebulaStatusDot :substate="estado.substate" :label="estado.label" />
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
