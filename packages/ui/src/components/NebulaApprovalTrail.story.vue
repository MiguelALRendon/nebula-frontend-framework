<script setup lang="ts">
import NebulaApprovalTrail, { type ApprovalEntry } from './NebulaApprovalTrail.vue'
import NebulaProvider from './NebulaProvider.vue'

const muchas: ApprovalEntry[] = [
  { id: 1, approver: 'Ana Pérez', at: '2026-12-01T09:15:00', decision: 'aprobado', note: 'Cumple con la política de compras.' },
  { id: 2, approver: 'Luis Gómez', at: '2026-12-02T11:40:00', decision: 'con-observaciones', note: 'Falta el comprobante fiscal.' },
  { id: 3, approver: 'Marta Ríos', at: '2026-12-03T16:05:00', decision: 'rechazado', note: 'Excede el presupuesto del área.' },
  { id: 4, approver: 'Paulo Díaz', at: '2026-12-04T10:30:00', decision: 'estadodeotrodominio', tone: 'info', decisionLabel: 'Escalado', icon: 'flag' },
]
const largo: ApprovalEntry[] = [
  {
    id: 1,
    approver: 'Nombremuylargoparaprobarelajuste'.repeat(3),
    at: '2026-12-01T09:15:00',
    decision: 'aprobado',
    decisionLabel: 'Aprobadoconunaetiquetamuylarga'.repeat(2),
    note: 'Notasinespacios'.repeat(12),
  },
]
const casos = [
  { id: 'una', locale: 'es', entries: muchas.slice(0, 1) },
  { id: 'muchas', locale: 'es', entries: muchas },
  { id: 'sin-nota', locale: 'es', entries: [{ id: 1, approver: 'Ana Pérez', at: '2026-12-01T09:15:00', decision: 'aprobado' }] },
  { id: 'sin-responsable', locale: 'es', entries: [{ id: 1, approver: '', at: '2026-12-01T09:15:00', decision: 'pendiente' }] },
  { id: 'vacio', locale: 'es', entries: [] as ApprovalEntry[] },
  { id: 'largo', locale: 'es', entries: largo },
  {
    id: 'extremo',
    locale: 'es',
    entries: [
      {
        id: 1,
        approver: 'Palabra'.repeat(43),
        at: '2026-12-01T09:15:00',
        decision: 'Palabra'.repeat(43),
        decisionLabel: 'Palabra'.repeat(43),
        note: 'Palabra'.repeat(43),
      },
    ],
  },
  { id: 'ingles', locale: 'en', entries: muchas.slice(0, 2) },
] as const
</script>

<template>
  <Story id="nebulaapprovaltrail" title="NebulaApprovalTrail">
    <Variant v-for="caso in casos" :id="`nebulaapprovaltrail-${caso.id}`" :key="caso.id" :title="caso.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="caso.locale" />
        <NebulaApprovalTrail :entries="[...caso.entries]" />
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
