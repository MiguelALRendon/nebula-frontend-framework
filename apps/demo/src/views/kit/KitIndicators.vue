<script setup lang="ts">
import { computed, ref } from 'vue'
import { capitalize, fmtCount, fmtMoney, fmtPercent, monthName, t } from '@/utils/format'
import {
  NebulaCard,
  NebulaIcon,
  NebulaActivityFeed,
  NebulaApprovalTrail,
  NebulaCommentThread,
  NebulaDiffViewer,
  NebulaStat,
  NebulaStatusPipeline,
  NebulaTimeline,
  NebulaWidgetBoard,
  type ApprovalEntry,
  type BoardWidget,
  type DiffField,
  type FeedEvent,
  type MentionOption,
  type PipelineStage,
  type ThreadComment,
  type TimelineItem,
  type UploadFile,
} from '@miguelalrendon/ui'

const board = ref<BoardWidget[]>([
  { id: 'ventas', title: 'Ventas', x: 0, y: 0, w: 4, h: 2 },
  { id: 'entregas', title: 'Entregas', x: 4, y: 0, w: 4, h: 2 },
  { id: 'clientes', title: 'Clientes', x: 8, y: 0, w: 4, h: 2 },
  { id: 'pendientes', title: 'Pendientes', x: 0, y: 2, w: 12, h: 2 },
])
const boardEditing = ref(false)
const boardTexts = computed<Record<string, string>>(() => ({
  ventas: t('demo.stat.thisMonth', { value: fmtMoney(1234567) }),
  entregas: t('demo.stat.onTime', { value: fmtPercent(91) }),
  clientes: t('demo.kit.active', { n: fmtCount(482) }),
  pendientes: t('demo.kit.pending', { review: fmtCount(36), authorize: fmtCount(4) }),
}))
const sales = [12, 18, 15, 22, 30, 28]
const events: TimelineItem[] = [
  { id: 1, type: 'create', title: 'Pedido creado', at: '2026-11-18T09:15:00', icon: 'plus' },
  { id: 2, type: 'comment', title: 'Comentario de Ana', description: 'Falta confirmar la dirección de entrega.', at: '2026-11-18T11:40:00', icon: 'comment' },
  { id: 3, type: 'edit', title: 'Importe actualizado', at: '2026-11-19T16:05:00', icon: 'edit', tone: 'warning' },
  { id: 4, type: 'close', title: 'Pedido entregado', at: '2026-11-20T12:45:00', icon: 'check', substate: 'entregado' },
]
const stages: PipelineStage[] = [
  { id: 'captura', label: 'Captura', state: 'completado' },
  { id: 'revision', label: 'Revisión', state: 'en-revision' },
  { id: 'autorizacion', label: 'Autorización', state: 'pendiente' },
  { id: 'cierre', label: 'Cierre' },
]
const trail: ApprovalEntry[] = [
  { id: 1, approver: 'Ana Pérez', at: '2026-11-18T09:15:00', decision: 'aprobado', note: 'Cumple con la política de compras.' },
  { id: 2, approver: 'Luis Gómez', at: '2026-11-19T11:40:00', decision: 'con-observaciones', note: 'Falta el comprobante fiscal.' },
  { id: 3, approver: '', at: '2026-11-20T16:05:00', decision: 'pendiente' },
]
const changes: DiffField[] = [
  { key: 'name', label: 'Nombre', before: 'Pedido 1042', after: 'Pedido 1042' },
  { key: 'status', label: 'Estado', before: 'En revisión', after: 'Autorizado' },
  { key: 'amount', label: 'Importe', kind: 'number', before: 12500, after: 13250.5 },
  { key: 'due', label: 'Entrega', kind: 'date', before: '2026-11-25', after: '2026-12-02' },
  { key: 'notes', label: 'Notas', after: 'Entregar en almacén' },
]
const activity: FeedEvent[] = [
  { id: 1, at: '2026-11-18T09:15:00', actor: 'Ana Pérez', text: 'creó el pedido', icon: 'plus' },
  { id: 2, at: '2026-11-18T11:40:00', actor: 'Luis Gómez', text: 'agregó un comentario', icon: 'comment' },
  { id: 3, at: '2026-11-19T16:05:00', actor: 'Marta Ríos', text: 'actualizó el importe', icon: 'edit' },
  { id: 4, at: '2026-11-20T12:45:00', text: 'El pedido se marcó como entregado', icon: 'check' },
]

const people: MentionOption[] = [
  { id: 'luis', label: 'Luis Gómez' },
  { id: 'marta', label: 'Marta Ríos' },
  { id: 'mario', label: 'Mario Paz' },
]
const comments = ref<ThreadComment[]>([
  { id: 1, author: 'Ana Pérez', at: '2026-11-18T09:15:00', body: 'Hola @luis, ¿confirmas la entrega con @marta?' },
  { id: 2, author: 'Luis Gómez', at: '2026-11-18T10:40:00', body: 'Confirmado, sale el jueves.', parentId: 1 },
])
const draft = ref('')
const replyDraft = ref('')
const replyingTo = ref<string | number | undefined>(undefined)
const options = ref<MentionOption[]>([])
const pending = ref<UploadFile[]>([])
let sequence = 100

function suggest(text: string): void {
  options.value = people.filter((person) => person.label.toLowerCase().includes(text.toLowerCase()))
}
function post(body: string, parentId?: string | number): void {
  sequence += 1
  comments.value = [...comments.value, { id: sequence, author: 'Tú', at: new Date().toISOString(), body, parentId }]
}
function publish(text: string): void {
  post(text)
  draft.value = ''
  pending.value = []
}
function answer(parentId: string | number, text: string): void {
  post(text, parentId)
  replyDraft.value = ''
  replyingTo.value = undefined
}
function attach(file: File): void {
  sequence += 1
  pending.value = [...pending.value, { id: `p${sequence}`, name: file.name, size: file.size, status: 'completado' }]
}
function detach(id: string): void {
  pending.value = pending.value.filter((file) => file.id !== id)
}
</script>

<template>
  <div class="kit-family">
    <NebulaCard title="Indicador clave" :columns="3">
      <NebulaStat
        label="Ventas"
        :value="1234567"
        trend="up"
        tone="success"
        :comparison="{ value: 1100000, label: t('demo.stat.previousMonth') }"
        :series="sales"
      >
        <template #icon><NebulaIcon name="wallet" :size="20" filled /></template>
      </NebulaStat>
      <NebulaStat label="Entregas a tiempo" :value="91" unit="%" trend="down" tone="warning" :comparison="{ value: 93, label: capitalize(monthName(10)) }" />
      <NebulaStat label="Clientes" :value="482" trend="flat" />
    </NebulaCard>
    <NebulaCard title="Tablero de widgets">
      <div class="span-all">
        <NebulaWidgetBoard v-model="board" v-model:editing="boardEditing" aria-label="Panel de control de ejemplo">
          <template v-for="widget in board" #[`widget-${widget.id}`] :key="widget.id">
            <p class="board-sample">{{ boardTexts[widget.id] }}</p>
          </template>
        </NebulaWidgetBoard>
      </div>
    </NebulaCard>
    <NebulaCard title="Línea de tiempo y etapas" :columns="2">
      <NebulaTimeline :items="events" />
      <NebulaStatusPipeline :stages="stages" current="revision" />
    </NebulaCard>
    <NebulaCard title="Historial de aprobaciones">
      <div class="span-all"><NebulaApprovalTrail :entries="trail" /></div>
    </NebulaCard>
    <NebulaCard title="Comparación de valores y actividad" :columns="2">
      <NebulaDiffViewer :fields="changes" />
      <NebulaActivityFeed :events="activity" />
    </NebulaCard>
    <NebulaCard title="Hilo de comentarios">
      <div class="span-all">
        <NebulaCommentThread
          v-model="draft"
          v-model:reply-draft="replyDraft"
          v-model:replying-to="replyingTo"
          :comments="comments"
          :pending-attachments="pending"
          :mentions="people"
          :mention-options="options"
          @mention-query="suggest"
          @submit="publish"
          @reply="answer"
          @attach="attach"
          @remove-attachment="detach"
          @cancel-attachment="detach"
        />
      </div>
    </NebulaCard>
  </div>
</template>

<style scoped src="./kit.css"></style>
