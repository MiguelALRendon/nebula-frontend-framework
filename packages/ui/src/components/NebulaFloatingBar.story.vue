<script setup lang="ts">
import NebulaFloatingBar from './NebulaFloatingBar.vue'
import NebulaButton from './NebulaButton.vue'
const estados = ['visible', 'varios-botones']
</script>

<template>
  <Story id="nebulafloatingbar" title="NebulaFloatingBar">
    <Variant v-for="estado in estados" :id="`nebulafloatingbar-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <p>Selección activa</p>
        <NebulaFloatingBar :show="true">
          <span class="n-num">3 seleccionados</span>
          <NebulaButton size="sm" variant="bordered">Archivar</NebulaButton>
          <NebulaButton v-if="estado === 'varios-botones'" size="sm" variant="bordered" danger>Eliminar</NebulaButton>
        </NebulaFloatingBar>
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
