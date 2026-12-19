<script setup lang="ts">
import NebulaStat from './NebulaStat.vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaIcon from './NebulaIcon.vue'

const series = [12, 18, 15, 22, 30, 28]
type StatProps = InstanceType<typeof NebulaStat>['$props']
const casos: { id: string; locale: 'es' | 'en'; props: StatProps }[] = [
  { id: 'sin-tendencia', locale: 'es', props: { label: 'Ventas', value: 1234567 } },
  {
    id: 'sube',
    locale: 'es',
    props: { label: 'Ventas', value: 1234567, trend: 'up', tone: 'success', comparison: { value: 1100000, label: 'Mes anterior' }, series },
  },
  {
    id: 'baja',
    locale: 'es',
    props: {
      label: 'Entregas a tiempo',
      value: 91,
      unit: '%',
      trend: 'down',
      tone: 'warning',
      comparison: { value: 93, label: 'Octubre' },
      series: [30, 28, 22, 15, 18, 12],
    },
  },
  { id: 'sin-comparacion', locale: 'es', props: { label: 'Clientes', value: 482, trend: 'flat' } },
  { id: 'sin-serie', locale: 'es', props: { label: 'Tickets', value: 56, trend: 'up', tone: 'error', series: [4] } },
  { id: 'divisor-cero', locale: 'es', props: { label: 'Altas', value: 12, trend: 'up', tone: 'info', comparison: { value: 0, label: 'Mes anterior' } } },
  {
    id: 'largo',
    locale: 'es',
    props: {
      label: 'Desincronizacionmasivadecomprobantesfiscales'.repeat(2),
      value: 9.99e21,
      unit: 'unidadesmuylargasdemedida'.repeat(2),
      trend: 'up',
      tone: 'success',
      comparison: { value: 1, label: 'Base'.repeat(12) },
    },
  },
  {
    id: 'extremo',
    locale: 'es',
    props: {
      label: 'Palabra'.repeat(43),
      value: 12,
      unit: 'Palabra'.repeat(43),
      trend: 'up',
      tone: 'success',
      comparison: { value: 10, label: 'Palabra'.repeat(43) },
    },
  },
  {
    id: 'ingles',
    locale: 'en',
    props: { label: 'Sales', value: 1234567, trend: 'up', tone: 'success', comparison: { value: 1100000, label: 'Last month' }, series },
  },
]
</script>

<template>
  <Story id="nebulastat" title="NebulaStat">
    <Variant v-for="caso in casos" :id="`nebulastat-${caso.id}`" :key="caso.id" :title="caso.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="caso.locale" />
        <NebulaStat v-bind="caso.props">
          <template #icon><NebulaIcon name="wallet" :size="20" filled /></template>
        </NebulaStat>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--sp-4);
  width: min(100vw, 20rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
