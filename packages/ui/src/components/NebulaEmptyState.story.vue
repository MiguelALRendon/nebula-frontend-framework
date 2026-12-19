<script setup lang="ts">
import NebulaButton from './NebulaButton.vue'
import NebulaEmptyState from './NebulaEmptyState.vue'
import NebulaProvider from './NebulaProvider.vue'

const estados = [
  { id: 'vacia', variant: 'empty', description: 'Todavía no hay facturas en este periodo.', action: 'Crear factura' },
  { id: 'sin-resultados', variant: 'no-results', description: 'Prueba con otro filtro.', action: 'Limpiar filtros' },
  { id: 'error', variant: 'error', description: 'No se pudo cargar la lista.', action: 'Reintentar' },
] as const
</script>

<template>
  <Story id="nebulaemptystate" title="NebulaEmptyState">
    <Variant v-for="estado in estados" :id="`nebulaemptystate-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <NebulaEmptyState :variant="estado.variant" :description="estado.description">
          <template #action>
            <NebulaButton size="sm">{{ estado.action }}</NebulaButton>
          </template>
        </NebulaEmptyState>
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
