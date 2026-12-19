<script setup lang="ts">
import { reactive } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaLightbox, { type LightboxImage } from './NebulaLightbox.vue'
import NebulaProvider from './NebulaProvider.vue'

const figura = (forma: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80" fill="gray">${forma}</svg>`)}`
const galeria: LightboxImage[] = [
  { src: figura('<circle cx="60" cy="40" r="30"/>'), alt: 'Círculo', caption: 'Plano de la sala' },
  { src: figura('<rect x="30" y="10" width="60" height="60" rx="12"/>'), alt: 'Cuadrado', caption: 'Vista del almacén' },
  { src: figura('<path d="M60 10l40 60H20z"/>'), alt: 'Triángulo' },
]
const estados = [
  { id: 'cerrado', inicial: false, images: galeria, index: 0 },
  { id: 'primera', inicial: true, images: galeria, index: 0 },
  { id: 'ultima', inicial: true, images: galeria, index: 2 },
  { id: 'invalida', inicial: true, images: [{ src: '/contrato.pdf', alt: 'Contrato' }, galeria[0]], index: 0 },
  { id: 'vacio', inicial: true, images: [], index: 0 },
]
const abiertos = reactive<Record<string, boolean>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.inicial])))
const posiciones = reactive<Record<string, number>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.index])))
</script>

<template>
  <Story id="nebulalightbox" title="NebulaLightbox">
    <Variant v-for="estado in estados" :id="`nebulalightbox-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <NebulaButton @click="abiertos[estado.id] = true">Abrir</NebulaButton>
        <NebulaLightbox v-model="abiertos[estado.id]" v-model:index="posiciones[estado.id]" :images="estado.images" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 24rem);
  min-height: 16rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
