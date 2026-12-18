<script setup lang="ts">
import { reactive } from 'vue'
import NebulaCommentThread, { type MentionOption, type ThreadComment } from './NebulaCommentThread.vue'
import NebulaProvider from './NebulaProvider.vue'
import type { UploadFile } from './NebulaFileUpload.vue'

type Id = string | number

interface Caso {
  id: string
  locale: 'es' | 'en'
  comments: ThreadComment[]
  attachments: boolean
  pending: UploadFile[]
  abre?: string
  replyingTo?: Id
}

const directorio: MentionOption[] = [
  { id: 'luis', label: 'Luis Gómez' },
  { id: 'marta', label: 'Marta Ríos' },
  { id: 'mario', label: 'Mario Paz' },
]
const base: ThreadComment[] = [
  { id: 1, author: 'Ana Pérez', at: '2026-12-01T09:15:00', body: 'Revisé el pedido y falta el comprobante.' },
  { id: 2, author: 'Luis Gómez', at: '2026-12-01T10:40:00', body: 'Lo subo hoy mismo.', parentId: 1 },
  { id: 3, author: 'Marta Ríos', at: '2026-12-02T16:05:00', body: 'Aprobado desde mi lado.' },
]
const conMenciones: ThreadComment[] = [
  { id: 1, author: 'Ana Pérez', at: '2026-12-01T09:15:00', body: 'Hola @luis, ¿puedes confirmar con @marta? Gracias @luisa.' },
  { id: 2, author: 'Luis Gómez', at: '2026-12-01T10:40:00', body: 'Ya le escribí @marta.', parentId: 1 },
]
const conAdjuntos: ThreadComment[] = [
  {
    id: 1,
    author: 'Ana Pérez',
    at: '2026-12-01T09:15:00',
    body: 'Adjunto el comprobante y la factura.',
    attachments: [
      { id: 'a', name: 'comprobante.pdf', size: 245760 },
      { id: 'b', name: 'factura.xml', size: 1843 },
      { id: 'c', name: 'notas.txt' },
    ],
  },
]
const largo: ThreadComment[] = [
  {
    id: 1,
    author: 'Nombremuylargosinespacios'.repeat(3),
    at: '2026-12-01T09:15:00',
    body: 'Textomuylargosinespacios'.repeat(10),
    attachments: [{ id: 'a', name: 'Archivomuylargosinespacios'.repeat(4) + '.pdf', size: 2048 }],
  },
]
const pendientes: UploadFile[] = [
  { id: 'p1', name: 'recibo.pdf', size: 120000, status: 'completado' },
  { id: 'p2', name: 'foto.png', size: 3400000, status: 'fallido', error: 'No se pudo subir' },
]

const casos: Caso[] = [
  { id: 'sin-comentarios', locale: 'es', comments: [], attachments: true, pending: [] },
  { id: 'con-respuestas', locale: 'es', comments: base, attachments: true, pending: [] },
  { id: 'con-menciones', locale: 'es', comments: conMenciones, attachments: true, pending: [] },
  { id: 'con-adjuntos', locale: 'es', comments: conAdjuntos, attachments: true, pending: pendientes },
  { id: 'sin-adjuntos', locale: 'es', comments: conAdjuntos, attachments: false, pending: [] },
  { id: 'lista-abierta', locale: 'es', comments: conMenciones, attachments: true, pending: [], abre: 'Hola @ma' },
  { id: 'responder', locale: 'es', comments: base, attachments: true, pending: [], replyingTo: 1 },
  { id: 'largo', locale: 'es', comments: largo, attachments: true, pending: [] },
  {
    id: 'extremo',
    locale: 'es',
    comments: [
      {
        id: 1,
        author: 'Palabra'.repeat(43),
        at: '2026-12-01T09:15:00',
        body: 'Palabra'.repeat(43),
        attachments: [{ id: 'a', name: 'Palabra'.repeat(43), size: 2048 }],
      },
      { id: 2, author: 'Palabra'.repeat(43), at: '2026-12-01T09:15:00', body: 'Palabra'.repeat(43), parentId: 1 },
    ],
    attachments: true,
    pending: [],
  },
  { id: 'ingles', locale: 'en', comments: base, attachments: true, pending: [] },
]

const estado = reactive(
  Object.fromEntries(
    casos.map((caso) => [
      caso.id,
      {
        draft: '',
        replyDraft: '',
        replyingTo: caso.replyingTo as Id | undefined,
        options: [] as MentionOption[],
        registro: [] as string[],
        pending: [...caso.pending],
      },
    ]),
  ),
)

const anota = (id: string, texto: string): void => {
  estado[id].registro.push(texto)
}
const consulta = (id: string, texto: string): void => {
  estado[id].options = directorio.filter((item) => item.label.toLowerCase().includes(texto.toLowerCase()))
  anota(id, `mention-query:${texto}`)
}
const preparados = new Set<string>()
const prepara = async (element: unknown, caso: Caso): Promise<void> => {
  if (!(element instanceof HTMLElement) || !caso.abre || preparados.has(caso.id)) return
  preparados.add(caso.id)
  let campo = element.querySelector('textarea')
  for (let intento = 0; !campo && intento < 60; intento += 1) {
    await new Promise((resolve) => requestAnimationFrame(resolve))
    campo = element.querySelector('textarea')
  }
  if (!campo) return
  campo.value = caso.abre
  campo.setSelectionRange(caso.abre.length, caso.abre.length)
  campo.dispatchEvent(new Event('input', { bubbles: true }))
}
</script>

<template>
  <Story id="nebulacommentthread" title="NebulaCommentThread">
    <Variant v-for="caso in casos" :id="`nebulacommentthread-${caso.id}`" :key="caso.id" :title="caso.id">
      <div :ref="(element) => prepara(element, caso)" data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="caso.locale" />
        <NebulaCommentThread
          v-model="estado[caso.id].draft"
          v-model:reply-draft="estado[caso.id].replyDraft"
          v-model:replying-to="estado[caso.id].replyingTo"
          :comments="caso.comments"
          :attachments="caso.attachments"
          :pending-attachments="estado[caso.id].pending"
          :mentions="directorio"
          :mention-options="estado[caso.id].options"
          region="mx"
          @submit="(texto, ids) => anota(caso.id, `submit:${texto}:${ids.join(',')}`)"
          @reply="(padre, texto) => anota(caso.id, `reply:${padre}:${texto}`)"
          @attach="(archivo) => anota(caso.id, `attach:${archivo.name}`)"
          @remove-attachment="(id) => anota(caso.id, `remove-attachment:${id}`)"
          @retry-attachment="(id) => anota(caso.id, `retry-attachment:${id}`)"
          @cancel-attachment="(id) => anota(caso.id, `cancel-attachment:${id}`)"
          @mention-query="(texto) => consulta(caso.id, texto)"
        />
        <ul data-testid="event-log" class="event-log">
          <li v-for="(entrada, indice) in estado[caso.id].registro" :key="indice">{{ entrada }}</li>
        </ul>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 36rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.event-log {
  margin: var(--sp-4) 0 0;
  padding: 0;
  list-style: none;
  font-size: var(--fs-xs);
  color: var(--text-2);
}
</style>
