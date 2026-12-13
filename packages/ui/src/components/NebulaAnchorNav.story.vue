<script setup lang="ts">
import NebulaProvider from './NebulaProvider.vue'
import NebulaAnchorNav from './NebulaAnchorNav.vue'

const sections = [
  { id: 'datos', label: 'Datos generales' },
  { id: 'entrega', label: 'Entrega' },
  { id: 'pagos', label: 'Pagos' },
  { id: 'historial', label: 'Historial' },
]

const estados = ['default', 'hover', 'foco']
</script>

<template>
  <Story id="nebulaanchornav" title="NebulaAnchorNav">
    <Variant v-for="estado in estados" :id="`nebulaanchornav-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <p class="story-title">Índice de una página larga</p>
        <div class="page">
          <NebulaAnchorNav :items="sections" />
          <div>
            <section v-for="section in sections" :id="section.id" :key="section.id" class="block">
              <h2>{{ section.label }}</h2>
              <p>Contenido de la sección {{ section.label.toLowerCase() }}.</p>
            </section>
          </div>
        </div>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 48rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.page {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
  gap: var(--sp-5);
}
.block {
  min-height: 24rem;
}
@media (max-width: 720px) {
  .page {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
