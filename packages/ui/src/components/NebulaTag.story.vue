<script setup lang="ts">
import NebulaTag from './NebulaTag.vue'
import NebulaProvider from './NebulaProvider.vue'

const estados = [
  { id: 'success', tone: 'success' as const, substate: undefined, text: 'Proveedor' },
  { id: 'info', tone: 'info' as const, substate: undefined, text: 'Servicios' },
  { id: 'warning', tone: 'warning' as const, substate: undefined, text: 'Urgente' },
  { id: 'error', tone: 'error' as const, substate: undefined, text: 'Restringido' },
  { id: 'sub-estado', tone: undefined, substate: 'cancelado', text: undefined },
  { id: 'largo', tone: 'info' as const, substate: undefined, text: 'Desincronizacionmasivadecomprobantesfiscales'.repeat(2) },
].map((estado) => ({ ...estado, locale: 'es' as const }))
</script>

<template>
  <Story id="nebulatag" title="NebulaTag">
    <Variant v-for="estado in estados" :id="`nebulatag-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="estado.locale" />
        <NebulaTag v-if="estado.text" :tone="estado.tone">{{ estado.text }}</NebulaTag>
        <NebulaTag v-else :substate="estado.substate" />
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
