<script setup lang="ts">
import { ref } from 'vue'
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import sample from '../../e2e/fixtures/muestra.pdf?url'
import NebulaDocumentViewer from './NebulaDocumentViewer.vue'
import NebulaProvider from './NebulaProvider.vue'
import { configurePdfViewer, type PdfLibrary } from '../utils/pdfViewerConfig'

const STALLED = 'nebuladocumentviewer-cargando'
configurePdfViewer({
  workerSrc,
  load: () =>
    new URLSearchParams(window.location.search).get('variantId') === STALLED
      ? new Promise(() => undefined)
      : (import('pdfjs-dist') as unknown as Promise<PdfLibrary>),
})

const corrupt = new Uint8Array([1, 2, 3, 4])
const casos = [
  { id: 'cargando', locale: 'es', src: sample, page: 1 },
  { id: 'pagina-1', locale: 'es', src: sample, page: 1 },
  { id: 'intermedia', locale: 'es', src: sample, page: 2 },
  { id: 'ultima', locale: 'es', src: sample, page: 3 },
  { id: 'error', locale: 'es', src: corrupt, page: 1 },
  { id: 'ingles', locale: 'en', src: sample, page: 1 },
] as const
const pages = ref<Record<string, number>>(Object.fromEntries(casos.map((caso) => [caso.id, caso.page])))
</script>

<template>
  <Story id="nebuladocumentviewer" title="NebulaDocumentViewer">
    <Variant v-for="caso in casos" :id="`nebuladocumentviewer-${caso.id}`" :key="caso.id" :title="caso.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="caso.locale" />
        <NebulaDocumentViewer v-model:page="pages[caso.id]" :src="caso.src" />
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
