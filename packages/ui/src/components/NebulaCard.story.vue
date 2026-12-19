<script setup lang="ts">
import NebulaCard from './NebulaCard.vue'
const estados = ['tarjeta', 'simple', 'tres-columnas', 'sin-relleno']
</script>

<template>
  <Story id="nebulacard" title="NebulaCard">
    <Variant v-for="estado in estados" :id="`nebulacard-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaCard
          class="wide"
          title="Resumen"
          :variant="estado === 'simple' ? 'simple' : 'card'"
          :columns="estado === 'tres-columnas' ? 3 : 1"
          :padded="estado !== 'sin-relleno'"
        >
          <template #head><span>Acciones</span></template>
          <p>Primero</p>
          <p>Segundo</p>
          <p>Tercero</p>
        </NebulaCard>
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
.wide {
  width: 100%;
}
</style>
