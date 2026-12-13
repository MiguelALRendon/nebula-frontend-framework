<script setup lang="ts">
import { fmtPercent } from '@/utils/format'
import { computed, reactive } from 'vue'
import { NCard, NButton, NBadge, NIcon, AreaChart, DonutChart, BarChart, notify, type IconName } from '@nebula/ui'
import { monthlyRevenue, monthlyDelivery, clients, teams, projects, weeklyActivity } from '@/data/mock'

const props = defineProps<{ mode?: string }>()
const reports: { id: string; name: string; desc: string; icon: IconName; when: string }[] = [
  { id: 'r1', name: 'Ingresos mensuales', desc: 'Ingreso recurrente por cliente y variación mensual.', icon: 'wallet', when: 'Hoy, 07:30' },
  { id: 'r2', name: 'Cumplimiento de entregas', desc: 'Entregas planeadas contra realizadas por equipo.', icon: 'target', when: 'Ayer, 18:00' },
  { id: 'r3', name: 'Carga por equipo', desc: 'Horas comprometidas frente a capacidad semanal.', icon: 'teams', when: '18 nov, 09:12' },
  { id: 'r4', name: 'Proyectos en riesgo', desc: 'Detalle de bloqueos, causas y responsables.', icon: 'warning', when: '17 nov, 16:45' },
]
const gen = reactive<Record<string, boolean>>({})
function run(r: (typeof reports)[number]) {
  gen[r.id] = true
  window.setTimeout(() => {
    gen[r.id] = false
    notify('success', 'Informe generado', `«${r.name}» está listo para descargar.`)
  }, 1500)
}
const sectors = computed(() => {
  const m: Record<string, number> = {}
  clients.forEach((c) => (m[c.sector] = (m[c.sector] ?? 0) + c.mrr))
  const cols = ['var(--p-500)', 'var(--s-600)', 'var(--info-em)', 'var(--warning-em)', 'var(--text-3)', 'var(--p-300)', 'var(--error-em)', 'var(--success-em)']
  return Object.entries(m)
    .sort((a, b) => b[1] - a[1])
    .map(([label, value], i) => ({ label, value: Math.round(value / 1000), color: cols[i % cols.length] }))
})
const isReports = computed(() => props.mode === 'reports')
</script>

<template>
  <div class="page">
    <div class="page-head enter"
      ><div
        ><h2>{{ isReports ? 'Informes' : 'Estadísticas' }}</h2
        ><p>{{ isReports ? 'Genera y descarga informes con los datos más recientes.' : 'Tendencias de ingresos, cumplimiento y carga operativa.' }}</p></div
      ></div
    >

    <div v-if="isReports" class="grid">
      <NCard v-for="(r, i) in reports" :key="r.id" class="s6 enter" :style="{ '--i': i }">
        <div class="span-all inline rep"
          ><span class="ri"><NIcon :name="r.icon" :size="22" filled /></span
          ><div class="grow"
            ><h3>{{ r.name }}</h3
            ><p class="muted">{{ r.desc }}</p
            ><small class="faint">Último: {{ r.when }}</small></div
          ><NButton icon="download" :loading="gen[r.id]" @click="run(r)">{{ gen[r.id] ? 'Generando' : 'Generar' }}</NButton></div
        >
      </NCard>
    </div>

    <div v-else class="grid">
      <NCard class="s8 enter" title="Ingreso recurrente (miles MXN)" style="--i: 1"
        ><template #head><NBadge tone="success" size="sm">+35 % en 6 meses</NBadge></template
        ><div class="span-all"><AreaChart :labels="monthlyDelivery.labels" :series="[{ name: 'MRR', data: monthlyRevenue }]" unit="k" /></div
      ></NCard>
      <NCard class="s4 enter" title="Ingreso por sector" style="--i: 2"
        ><div class="span-all"><DonutChart :items="sectors" center="247k" sub="MXN / mes" :size="150" /></div
      ></NCard>
      <NCard class="s6 enter" title="Carga por equipo" style="--i: 3"
        ><div class="span-all"><BarChart :labels="teams.map((t) => t.name.split(' ')[0])" :a="teams.map((t) => t.load)" a-name="Carga" :height="200" /></div
      ></NCard>
      <NCard class="s6 enter" title="Creadas vs. hechas · semana" style="--i: 4"
        ><div class="span-all"
          ><BarChart :labels="weeklyActivity.labels" :a="weeklyActivity.created" :b="weeklyActivity.done" a-name="Creadas" b-name="Hechas" :height="200" /></div
      ></NCard>
      <NCard class="s12 enter" title="Resumen" :columns="3" style="--i: 5">
        <div class="kv"
          ><span class="k">Presupuesto total</span><span class="num">{{ (projects.reduce((a, p) => a + p.budget, 0) / 1e6).toFixed(1) }} M</span></div
        >
        <div class="kv"
          ><span class="k">Avance promedio</span><span class="num">{{ fmtPercent(projects.reduce((a, p) => a + p.progress, 0) / projects.length) }}</span></div
        >
        <div class="kv"
          ><span class="k">Proyectos en riesgo o bloqueados</span
          ><span class="num">{{ projects.filter((p) => p.status === 'riesgo' || p.status === 'bloqueado').length }}</span></div
        >
      </NCard>
    </div>
  </div>
</template>

<style scoped>
.ri {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--primary-tint);
  color: var(--s-600);
  flex: none;
}
[data-theme='dark'] .ri {
  color: var(--p-300);
}
.rep {
  align-items: center;
}
h3 {
  font-size: var(--fs-lg);
}
small {
  font-size: var(--fs-xs);
}
.num {
  font-family: var(--font-display);
  font-size: var(--fs-2xl);
  font-weight: var(--fw-bold);
}
@media (max-width: 720px) {
  .rep {
    flex-wrap: wrap;
  }
}
</style>
