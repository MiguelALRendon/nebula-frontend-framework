<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  NebulaButton,
  NebulaCard,
  NebulaBulletChart,
  NebulaCalendarHeatmap,
  NebulaChartLegend,
  NebulaComboChart,
  NebulaFunnelChart,
  NebulaGaugeChart,
  NebulaHeatmapChart,
  NebulaHorizontalBarChart,
  NebulaLineChart,
  NebulaRadarChart,
  NebulaScatterChart,
  NebulaStackedBarChart,
  NebulaTreemapChart,
  NebulaWaterfallChart,
  NebulaSparkline,
  type ChartThreshold,
} from '@miguelalrendon/ui'

const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun']
const lines = [
  { id: 'ventas', label: 'Ventas', values: [12, 18, 15, 22, 30, 28] },
  { id: 'costos', label: 'Costos', values: [8, 10, 9, 14, 16, 15] },
  { id: 'margen', label: 'Margen', values: [0.33, 0.44, 0.4, 0.36, 0.47, 0.46], axis: 'secondary' as const },
]
const mix = ref<'absolute' | 'percent'>('absolute')
const stacks = [
  { id: 'a', label: 'Producto A', values: [10, 20, 15, 25, 18, 22] },
  { id: 'b', label: 'Producto B', values: [30, 20, 25, 15, 28, 20] },
  { id: 'c', label: 'Producto C', values: [5, 8, 6, 9, 7, 12] },
]
const ranking = [
  { id: 'n', label: 'Monterrey', value: 320 },
  { id: 's', label: 'Guadalajara', value: 910 },
  { id: 'e', label: 'Mérida', value: 540 },
  { id: 'o', label: 'Puebla', value: 780 },
]
const bars = [
  { id: 'v', label: 'Ventas', values: [1000, 1400, 1200, 1800, 2000, 1700] },
  { id: 'c', label: 'Costos', values: [600, 800, 700, 1000, 1100, 900] },
]
const margin = { id: 'm', label: 'Margen', values: [0.12, 0.18, 0.16, 0.22, 0.25, 0.21] }
const levels: ChartThreshold[] = [
  { upTo: 40, label: 'Crítico', status: 'vencido' },
  { upTo: 70, label: 'Atención', status: 'por-vencer' },
  { upTo: 100, label: 'Bien', status: 'aprobado' },
]
const stages = [
  { id: 'v', label: 'Visitas', value: 12000 },
  { id: 'p', label: 'Prospectos', value: 4800 },
  { id: 'o', label: 'Oportunidades', value: 1500 },
  { id: 'c', label: 'Clientes', value: 300 },
]
const steps = [
  { id: 'i', label: 'Inicio', value: 1000, kind: 'total' as const },
  { id: 'v', label: 'Ventas', value: 600 },
  { id: 'c', label: 'Costos', value: -450 },
  { id: 'g', label: 'Gastos', value: -350 },
  { id: 'f', label: 'Final', value: 800, kind: 'total' as const },
]
const shifts = ['Mañana', 'Tarde', 'Noche']
const weekdays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']
const load = [
  [3, 8, 1],
  [5, 13, 9],
  [1, 4, null],
  [7, 11, 2],
  [6, 9, 4],
]
const activity = Array.from({ length: 365 }, (_, index) => new Date(2026, 0, 1 + index, 12))
  .filter((date) => date.getFullYear() === 2026 && date.getDay() !== 0)
  .map((date) => ({
    date: `2026-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
    value: (date.getDate() * 7 + date.getMonth() * 3) % 13,
  }))
const budget = [
  {
    id: 'ventas',
    label: 'Ventas',
    value: 60,
    children: [
      { id: 'ventas-n', label: 'Norte', value: 40 },
      { id: 'ventas-s', label: 'Sur', value: 20 },
    ],
  },
  { id: 'soporte', label: 'Soporte', value: 30 },
  { id: 'otros', label: 'Otros', value: 10 },
]
const axes = ['Calidad', 'Precio', 'Soporte', 'Rapidez', 'Diseño']
const radar = [
  { id: 'a', label: 'Producto A', values: [8, 6, 7, 9, 5] },
  { id: 'b', label: 'Producto B', values: [5, 9, 6, 4, 8] },
]
const clients = [
  { id: 'c1', label: 'Atlas', x: 12, y: 40, size: 30 },
  { id: 'c2', label: 'Boreal', x: 30, y: 22, size: 80 },
  { id: 'c3', label: 'Cumbre', x: 45, y: 65, size: 10 },
  { id: 'c4', label: 'Delta', x: 60, y: 48, size: 50 },
  { id: 'c5', label: 'Éter', x: 78, y: 80, size: 20 },
]
const shown = ref(['ventas', 'costos', 'margen'])
const hidden = computed(() => lines.map((item) => item.id).filter((id) => !shown.value.includes(id)))
const day = ref('')
const picked = ref('')
const pick = (id: string) => (picked.value = id)
const toggleMix = () => (mix.value = mix.value === 'absolute' ? 'percent' : 'absolute')
</script>

<template>
  <div class="kit-family">
    <NebulaCard title="Mini-gráfica"><NebulaSparkline :data="[12, 18, 15, 22, 30, 28]" /></NebulaCard>
    <NebulaCard title="Líneas y combinada">
      <div class="span-all stack">
        <NebulaChartLegend v-model="shown" :items="lines" />
        <NebulaLineChart :categories="months" :series="lines" :hiddenIds="hidden" ariaLabel="Ventas, costos y margen" />
        <NebulaComboChart :categories="months" :bars="bars" :line="margin" ariaLabel="Ventas, costos y margen combinados" />
      </div>
    </NebulaCard>
    <NebulaCard title="Barras" :columns="2">
      <div class="stack">
        <NebulaButton size="sm" variant="bordered" @click="toggleMix">{{ mix === 'absolute' ? 'Ver en porcentaje' : 'Ver en valores' }}</NebulaButton>
        <NebulaStackedBarChart :categories="months" :series="stacks" :mode="mix" data-toggle ariaLabel="Ventas por producto" />
      </div>
      <div class="stack">
        <NebulaHorizontalBarChart :items="ranking" sort="desc" ariaLabel="Ranking de ventas por ciudad" @select="pick" />
        <p v-if="picked" class="muted">Elegido: {{ picked }}</p>
      </div>
    </NebulaCard>
    <NebulaCard title="Medidor y bala" :columns="2">
      <NebulaGaugeChart :value="55" :target="80" :thresholds="levels" ariaLabel="Avance del mes" />
      <NebulaBulletChart :value="70" :target="90" :ranges="levels" label="Ingresos del trimestre" />
    </NebulaCard>
    <NebulaCard title="Embudo y cascada" :columns="2">
      <NebulaFunnelChart :stages="stages" ariaLabel="Conversión de ventas" />
      <NebulaWaterfallChart :steps="steps" data-toggle ariaLabel="Flujo de caja" />
    </NebulaCard>
    <NebulaCard title="Calor y calendario">
      <div class="span-all stack">
        <NebulaHeatmapChart :rows="weekdays" :cols="shifts" :values="load" ariaLabel="Carga por turno" />
        <NebulaCalendarHeatmap :year="2026" :days="activity" ariaLabel="Actividad de 2026" @select="day = $event" />
        <p v-if="day" class="muted">Día elegido: {{ day }}</p>
      </div>
    </NebulaCard>
    <NebulaCard title="Jerarquía, radar y dispersión" :columns="2">
      <NebulaTreemapChart :nodes="budget" ariaLabel="Presupuesto por área" />
      <NebulaRadarChart :axes="axes" :series="radar" :max="10" ariaLabel="Comparativo de productos" />
      <NebulaScatterChart :points="clients" ariaLabel="Clientes por ingreso y antigüedad" />
    </NebulaCard>
  </div>
</template>

<style scoped src="./kit.css"></style>
