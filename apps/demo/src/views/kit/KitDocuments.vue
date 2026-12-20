<script setup lang="ts">
import { ref } from 'vue'
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import sample from '@/assets/muestra.pdf?url'
import { NebulaCard, NebulaDivider, NebulaGrid, NebulaKbd, NebulaPrintView, NebulaScrollArea, NebulaStack } from '@miguelalrendon/ui'
import { NebulaDocumentViewer, configurePdfViewer } from '@miguelalrendon/ui/document-viewer'

configurePdfViewer({ workerSrc })

const page = ref(1)
const rows = Array.from({ length: 30 }, (_, index) => `Movimiento ${index + 1} del libro de ejemplo`)
const tiles = ['Ingresos', 'Egresos', 'Pendientes', 'Aprobados', 'Rechazados', 'Archivados']
const lines = ['Pedido 1042 · Cliente Aurora · 12 piezas', 'Pedido 1043 · Cliente Boreal · 4 piezas', 'Pedido 1044 · Cliente Cenit · 9 piezas']
</script>

<template>
  <div class="kit-family">
    <NebulaCard title="Disposición" :columns="2">
      <NebulaStack :gap="3">
        <span>Elementos en pila vertical</span>
        <NebulaStack direction="horizontal" :gap="4" align="center">
          <span>Izquierda</span>
          <NebulaDivider orientation="vertical" />
          <span>Derecha</span>
        </NebulaStack>
        <NebulaDivider label="Separador con etiqueta" />
        <NebulaGrid :columns="3" :gap="3">
          <span v-for="tile in tiles" :key="tile" class="tile">{{ tile }}</span>
        </NebulaGrid>
        <NebulaGrid min-item-width="9rem" :gap="3">
          <span v-for="tile in tiles.slice(0, 4)" :key="tile" class="tile">{{ tile }}</span>
        </NebulaGrid>
      </NebulaStack>
      <NebulaStack :gap="4">
        <NebulaScrollArea label="Libro de movimientos" max-height="11rem">
          <p v-for="row in rows" :key="row" class="row">{{ row }}</p>
        </NebulaScrollArea>
        <p class="keys">
          Abrir la paleta: <NebulaKbd :keys="['Ctrl', 'K']" />. Cerrar: <NebulaKbd :keys="['Escape']" />. Navegar:
          <NebulaKbd :keys="['Shift', 'Alt', 'ArrowDown']" />.
        </p>
      </NebulaStack>
    </NebulaCard>
    <NebulaCard title="Vista de impresión">
      <div class="span-all">
        <NebulaPrintView document-title="Resumen de pedidos">
          <h4>Resumen de pedidos</h4>
          <p v-for="line in lines" :key="line">{{ line }}</p>
        </NebulaPrintView>
      </div>
    </NebulaCard>
    <NebulaCard title="Visor de documentos">
      <div class="span-all"><NebulaDocumentViewer v-model:page="page" :src="sample" label="Informe de ejemplo" /></div>
    </NebulaCard>
  </div>
</template>

<style scoped src="./kit.css"></style>

<style scoped>
.tile {
  padding: var(--sp-2) var(--sp-3);
  border-radius: var(--r-sm);
  background: var(--glass-hover);
}
.row {
  margin: 0;
  padding: var(--sp-1) 0;
}
.keys {
  margin: 0;
}
</style>
