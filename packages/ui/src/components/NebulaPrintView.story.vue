<script setup lang="ts">
import NebulaPrintView from './NebulaPrintView.vue'
import NebulaProvider from './NebulaProvider.vue'

const paragraphs = Array.from({ length: 150 }, (_, index) => `Párrafo ${index + 1} del informe de ejemplo. Todos los datos son inventados.`)
const largo = 'Textomuylargosinespacios'.repeat(14)
const casos = [
  { id: 'con-boton', showButton: true, clipped: false },
  { id: 'sin-boton', showButton: false, clipped: false },
  { id: 'contenido-largo', showButton: true, clipped: true },
  { id: 'extremo', showButton: true, clipped: false },
] as const
</script>

<template>
  <Story id="nebulaprintview" title="NebulaPrintView">
    <Variant v-for="caso in casos" :id="`nebulaprintview-${caso.id}`" :key="caso.id" :title="caso.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <div :class="{ clipped: caso.clipped }">
          <NebulaPrintView document-title="Informe de ejemplo" :show-button="caso.showButton">
            <h3>Informe de ejemplo</h3>
            <p v-if="caso.id === 'extremo'">{{ largo }}</p>
            <template v-else>
              <p v-for="paragraph in paragraphs.slice(0, caso.clipped ? 150 : 3)" :key="paragraph">{{ paragraph }}</p>
            </template>
          </NebulaPrintView>
        </div>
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
.clipped {
  height: 14rem;
  overflow: hidden;
}
</style>
