<script setup lang="ts">
import { progressTone } from '@/utils/tones'
import { isoDaysFromToday } from '@/data/clock'
import { computed, onMounted, ref } from 'vue'
import { NCard, NButton, NBadge, NProgress, NSkeleton, NLoader, NIcon, AreaChart, DonutChart, BarChart, Sparkline, notify } from '@nebula/ui'
import UserAvatar from '@/components/UserAvatar.vue'
import UserAvatarStack from '@/components/UserAvatarStack.vue'
import { projects, tasks, activity, statusMeta, monthlyDelivery, weeklyActivity, me, userById, activityMeta, clientById, type ProjectStatus } from '@/data/mock'
import { openProject, editProject } from '@/stores/projectTabs'
import { openView } from '@/stores/workspace'
import { projectFilter } from '@/stores/filters'
import { relative, fmtShort, fmtMoney, fmtPercent } from '@/utils/format'

const loading = ref(true)
const refreshing = ref(false)
onMounted(() => window.setTimeout(() => (loading.value = false), 900))
function refresh() {
  refreshing.value = true
  loading.value = true
  window.setTimeout(() => {
    loading.value = false
    refreshing.value = false
    notify('success', 'Panel actualizado', 'Los indicadores reflejan los datos de esta mañana.')
  }, 1100)
}

const hour = new Date().getHours()
const greeting = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches'
const active = computed(() => projects.filter((p) => p.status !== 'completado').length)
const risk = computed(() => projects.filter((p) => p.status === 'riesgo' || p.status === 'bloqueado').length)
const dueToday = tasks.filter((t) => t.status !== 'hecha' && t.due <= isoDaysFromToday(4)).length
const mrr = 247400
const counts = computed(() => (Object.keys(statusMeta) as ProjectStatus[]).map((s) => ({ s, n: projects.filter((p) => p.status === s).length })))
const taskDist = computed(() => [
  { label: 'Hechas', value: tasks.filter((t) => t.status === 'hecha').length, color: 'var(--p-500)' },
  { label: 'En curso', value: tasks.filter((t) => t.status === 'curso').length, color: 'var(--info-em)' },
  { label: 'En revisión', value: tasks.filter((t) => t.status === 'revision').length, color: 'var(--warning-em)' },
  { label: 'Pendientes', value: tasks.filter((t) => t.status === 'pendiente').length, color: 'var(--text-3)' },
])
const recent = [...projects]
  .filter((p) => p.status !== 'completado')
  .sort((a, b) => a.due.localeCompare(b.due))
  .slice(0, 5)
const projMenu = (id: string) => ({
  title: id,
  items: [
    { label: 'Abrir detalle', icon: 'external' as const, action: () => openProject(id) },
    { label: 'Editar', icon: 'edit' as const, action: () => editProject(id) },
    { label: 'Copiar identificador', icon: 'clip' as const, action: () => notify('info', 'Identificador copiado', id) },
  ],
})
const cardMenu = (t: string) => () => ({
  title: t,
  items: [
    { label: 'Ver proyectos', icon: 'projects' as const, action: () => openView('projects') },
    { label: 'Ver estadísticas', icon: 'stats' as const, action: () => openView('stats') },
    { label: 'Actualizar panel', icon: 'refresh' as const, action: refresh },
  ],
})
function goFilter(s: string) {
  projectFilter.value = s
  openView('projects')
}
</script>

<template>
  <div class="page">
    <div class="page-head enter">
      <div>
        <h2>{{ greeting }}, {{ me.name.split(' ')[0] }}</h2>
        <p
          >Tienes <b>{{ dueToday }} tareas</b> que vencen esta semana y <b>{{ risk }} proyectos</b> que necesitan atención.</p
        >
      </div>
      <div class="tools">
        <NButton variant="bordered" icon="refresh" :loading="refreshing" @click="refresh">Actualizar</NButton>
        <NButton icon="projects" @click="openView('projects')">Ver proyectos</NButton>
      </div>
    </div>

    <Transition name="fade" mode="out-in">
      <div v-if="loading" key="sk" class="grid skel" aria-busy="true" aria-label="Cargando panel">
        <NCard v-for="n in 4" :key="n" class="s3"
          ><div class="stack"><NSkeleton w="40%" h="12px" /><NSkeleton w="60%" h="34px" /><NSkeleton w="80%" h="12px" /></div
        ></NCard>
        <NCard class="s8"
          ><div class="loadbox"><NLoader :size="64" /><span class="muted">Preparando tus indicadores…</span></div></NCard
        >
        <NCard class="s4"
          ><div class="stack"><NSkeleton h="150px" r="32px" /><NSkeleton w="70%" /></div
        ></NCard>
      </div>

      <div v-else key="ct" class="grid">
        <NCard class="s3 enter" style="--i: 0" v-ctx="cardMenu('Indicador')"
          ><div class="metric"
            ><span class="ic"><NIcon name="projects" :size="20" filled /></span
            ><div class="kv"
              ><span class="k">Proyectos activos</span><span class="num">{{ active }}</span></div
            ><div class="foot"><NBadge tone="success" size="sm">+3 este mes</NBadge></div></div
          ></NCard
        >
        <NCard class="s3 enter" style="--i: 1" v-ctx="cardMenu('Indicador')"
          ><div class="metric"
            ><span class="ic"><NIcon name="tasks" :size="20" filled /></span
            ><div class="kv"
              ><span class="k">Tareas hechas · semana</span><span class="num">{{ weeklyActivity.done.reduce((a, b) => a + b) }}</span></div
            ><div class="foot"><Sparkline :data="weeklyActivity.done" /><NBadge tone="success" size="sm">+12 %</NBadge></div></div
          ></NCard
        >
        <NCard class="s3 enter" style="--i: 2" v-ctx="cardMenu('Indicador')"
          ><div class="metric"
            ><span class="ic"><NIcon name="wallet" :size="20" filled /></span
            ><div class="kv"
              ><span class="k">Ingreso recurrente</span><span class="num">{{ fmtMoney(mrr) }}</span></div
            ><div class="foot"><NProgress :value="82" label="Avance de la meta mensual" /><small>82 % de la meta</small></div></div
          ></NCard
        >
        <NCard class="s3 enter" style="--i: 3" v-ctx="cardMenu('Indicador')"
          ><div class="metric"
            ><span class="ic"><NIcon name="target" :size="20" filled /></span
            ><div class="kv"><span class="k">Entregas a tiempo</span><span class="num">91 %</span></div
            ><div class="foot"><NBadge tone="warning" size="sm">−2 pts vs. octubre</NBadge></div></div
          ></NCard
        >

        <NCard class="s8 enter" style="--i: 4" title="Entregas planeadas vs. realizadas" v-ctx="cardMenu('Entregas planeadas vs. realizadas')">
          <template #head><NBadge tone="info" size="sm">Últimos 6 meses</NBadge></template>
          <div class="span-all"
            ><AreaChart
              :labels="monthlyDelivery.labels"
              :series="[
                { name: 'Planeadas', data: monthlyDelivery.planned },
                { name: 'Entregadas', data: monthlyDelivery.delivered },
              ]"
          /></div>
        </NCard>
        <NCard class="s4 enter" style="--i: 5" title="Distribución de tareas" v-ctx="cardMenu('Distribución de tareas')">
          <div class="span-all"><DonutChart :items="taskDist" :center="String(tasks.length)" sub="tareas" :size="150" /></div>
        </NCard>

        <NCard class="s7 enter" style="--i: 6" title="Proyectos próximos a vencer" v-ctx="cardMenu('Proyectos próximos a vencer')">
          <template #head><NButton size="sm" variant="bordered" icon="right" @click="openView('projects')">Todos</NButton></template>
          <div class="span-all">
            <button v-for="p in recent" :key="p.id" class="list-row" v-ctx="() => projMenu(p.id)" @click="openProject(p.id)">
              <div class="grow"
                ><div class="ellipsis"
                  ><b>{{ p.name }}</b></div
                ><small class="faint">{{ clientById(p.client).name }} · vence {{ fmtShort(p.due) }}</small></div
              >
              <UserAvatarStack :ids="p.owners" :max="2" :size="28" />
              <div class="pg"
                ><NProgress :value="p.progress" :tone="p.status === 'riesgo' ? 'warning' : p.status === 'bloqueado' ? 'error' : 'primary'" /><small
                  class="mono"
                  >{{ fmtPercent(p.progress) }}</small
                ></div
              >
            </button>
          </div>
        </NCard>
        <NCard class="s5 enter" style="--i: 7" title="Estado de proyectos" v-ctx="cardMenu('Estado de proyectos')">
          <div class="span-all stack">
            <button v-for="c in counts" :key="c.s" class="list-row st" @click="goFilter(c.s === 'planificacion' ? '' : c.s)">
              <NBadge :tone="statusMeta[c.s].tone" :icon="statusMeta[c.s].icon">{{ statusMeta[c.s].label }}</NBadge>
              <div class="grow"><NProgress :value="(c.n / projects.length) * 100" :tone="progressTone(statusMeta[c.s].tone)" /></div>
              <b class="mono">{{ c.n }}</b>
            </button>
          </div>
        </NCard>

        <NCard class="s5 enter" style="--i: 8" title="Actividad semanal" v-ctx="cardMenu('Actividad semanal')">
          <div class="span-all"
            ><BarChart :labels="weeklyActivity.labels" :a="weeklyActivity.created" :b="weeklyActivity.done" a-name="Creadas" b-name="Hechas"
          /></div>
          <div class="span-all inline lg"
            ><span><i class="d a" />Creadas</span><span><i class="d b" />Hechas</span></div
          >
        </NCard>
        <NCard class="s7 enter" style="--i: 9" title="Actividad reciente" v-ctx="cardMenu('Actividad reciente')">
          <template #head><NButton size="sm" variant="bordered" icon="right" @click="openView('activity')">Ver todo</NButton></template>
          <div class="span-all">
            <div
              v-for="a in activity.slice(0, 5)"
              :key="a.id"
              class="list-row"
              v-ctx="
                () => ({
                  title: a.target,
                  items: [
                    { label: 'Abrir centro de actividad', icon: 'activity', action: () => openView('activity') },
                    { label: 'Copiar descripción', icon: 'copy', action: () => notify('info', 'Copiado', a.target) },
                  ],
                })
              "
            >
              <UserAvatar :id="a.user" :size="36" />
              <div class="grow"
                ><p
                  ><b>{{ userById(a.user).name.split(' ')[0] }}</b> {{ a.text }} <b>{{ a.target }}</b></p
                ><small class="faint">{{ relative(a.date) }}</small></div
              >
              <NBadge :tone="activityMeta[a.type].tone" :icon="activityMeta[a.type].icon" size="sm">{{ activityMeta[a.type].label }}</NBadge>
            </div>
          </div>
        </NCard>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.metric {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
}
.ic {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--s-600);
  background: var(--primary-tint);
}
[data-theme='dark'] .ic {
  color: var(--p-300);
}
.num {
  font-family: var(--font-display);
  font-size: clamp(var(--fs-xl), 19.5cqi, var(--fs-3xl));
  font-variant-numeric: tabular-nums;
  font-weight: var(--fw-bold);
  letter-spacing: -0.03em;
  line-height: 1.1;
}
.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  min-height: 28px;
  flex-wrap: wrap;
}
.foot :deep(.prog) {
  flex: 1;
  min-width: 60px;
}
small {
  font-size: var(--fs-xs);
  color: var(--text-3);
}
.pg {
  width: 110px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-end;
}
.pg :deep(.prog) {
  width: 100%;
}
.st {
  gap: var(--sp-3);
}
.st :deep(.badge) {
  min-width: 138px;
}
.loadbox {
  display: grid;
  place-items: center;
  gap: var(--sp-3);
  height: 220px;
}
.lg {
  justify-content: center;
  font-size: var(--fs-sm);
  color: var(--text-2);
}
.lg span {
  display: flex;
  gap: 6px;
  align-items: center;
}
.d {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}
.d.a {
  background: var(--p-500);
}
.d.b {
  background: var(--s-600);
}
[data-theme='dark'] .d.b {
  background: var(--info-em);
}
@media (max-width: 720px) {
  .pg {
    width: 76px;
  }
  .list-row :deep(.stack) {
    display: none;
  }
}
</style>
