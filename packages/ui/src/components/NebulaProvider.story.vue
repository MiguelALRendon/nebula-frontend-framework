<script setup lang="ts">
import NebulaProvider from './NebulaProvider.vue'
import NebulaButton from './NebulaButton.vue'
import NebulaField from './NebulaField.vue'
const estados = ['comodo', 'compacto']
</script>

<template>
  <Story id="nebulaprovider" title="NebulaProvider">
    <Variant v-for="estado in estados" :id="`nebulaprovider-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :density="estado === 'compacto' ? 'compact' : 'comfortable'" locale="es">
          <NebulaField label="Nombre" model-value="Ana" />
          <NebulaButton>Guardar</NebulaButton>
        </NebulaProvider>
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
.story-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--sp-4);
}
</style>
