<script setup lang="ts">
import { reactive } from 'vue'
import NebulaFileUpload, { type UploadFile, type UploadRejection } from './NebulaFileUpload.vue'

const LISTA: UploadFile[] = [
  { id: 'f1', name: 'contrato-firmado.pdf', size: 1572864, status: 'en-cola' },
  { id: 'f2', name: 'factura-noviembre.xml', size: 20480, status: 'subiendo', progress: 50 },
  { id: 'f3', name: 'logo.png', size: 524288, status: 'completado' },
  { id: 'f4', name: 'respaldo.zip', size: 3221225472, status: 'fallido', error: 'Se perdió la conexión' },
]

interface Estado {
  id: string
  files: UploadFile[]
  dragDrop?: boolean
  disabled?: boolean
}

const estados: Estado[] = [
  { id: 'vacio', files: [] },
  { id: 'hover', files: [] },
  { id: 'presionado', files: [] },
  { id: 'foco', files: [] },
  { id: 'arrastrando', files: [] },
  { id: 'lista', files: LISTA },
  { id: 'subiendo', files: [LISTA[1]] },
  { id: 'rechazo', files: [] },
  { id: 'deshabilitado', files: [LISTA[2]], disabled: true },
  { id: 'sin-arrastre', files: [], dragDrop: false },
  { id: 'textos-largos', files: [{ id: 'l1', name: `${'n'.repeat(200)}.pdf`, size: 10, status: 'fallido', error: 'E'.repeat(200) }] },
]

const archivos = reactive<Record<string, UploadFile[]>>(Object.fromEntries(estados.map((estado) => [estado.id, [...estado.files]])))
const registros = reactive<Record<string, string[]>>({})
const anota = (id: string, texto: string): void => {
  registros[id] = [...(registros[id] ?? []), texto]
}
let siguiente = 0
function alElegir(id: string, nuevos: File[]): void {
  anota(id, `select:${nuevos.map((archivo) => archivo.name).join(',')}`)
  archivos[id] = [
    ...archivos[id],
    ...nuevos.map((archivo) => ({ id: `n${(siguiente += 1)}`, name: archivo.name, size: archivo.size, status: 'en-cola' as const })),
  ]
}
const alRechazar = (id: string, rechazo: UploadRejection): void => anota(id, `reject:${rechazo.file.name}:${rechazo.reason}`)
function alQuitar(id: string, archivo: string): void {
  anota(id, `remove:${archivo}`)
  archivos[id] = archivos[id].filter((item) => item.id !== archivo)
}
</script>

<template>
  <Story id="nebulafileupload" title="NebulaFileUpload">
    <Variant v-for="estado in estados" :id="`nebulafileupload-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaFileUpload
          :files="archivos[estado.id]"
          label="Documentos del cliente"
          :accept="['.pdf', '.xml', 'image/*']"
          :max-size="2097152"
          :max-files="5"
          :drag-drop="estado.dragDrop"
          :disabled="estado.disabled"
          @select="alElegir(estado.id, $event)"
          @reject="alRechazar(estado.id, $event)"
          @remove="alQuitar(estado.id, $event)"
          @retry="anota(estado.id, `retry:${$event}`)"
          @cancel="anota(estado.id, `cancel:${$event}`)"
        />
        <ul data-testid="event-log" class="event-log">
          <li v-for="(entrada, indice) in registros[estado.id] ?? []" :key="indice">{{ entrada }}</li>
        </ul>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 30rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.event-log {
  margin: var(--sp-4) 0 0;
  padding: 0;
  list-style: none;
  overflow-wrap: anywhere;
  font-size: var(--fs-xs);
  color: var(--text-2);
}
</style>
