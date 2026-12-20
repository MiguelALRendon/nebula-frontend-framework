<script setup lang="ts">
import { progressTone } from '@/utils/tones'
import { isoDaysFromToday } from '@/data/clock'
import { computed, onMounted, ref } from 'vue'
import {
  NebulaCard,
  NebulaButton,
  NebulaBadge,
  NebulaProgress,
  NebulaSkeleton,
  NebulaLoader,
  NebulaIcon,
  NebulaAreaChart,
  NebulaDonutChart,
  NebulaBarChart,
  NebulaStat,
  notify,
} from '@miguelalrendon/ui'
import UserAvatar from '@/components/UserAvatar.vue'
import UserAvatarStack from '@/components/UserAvatarStack.vue'
import { projects, tasks, activity, statusMeta, monthlyDelivery, weeklyActivity, me, userById, activityMeta, clientById, type ProjectStatus } from '@/data/mock'
import { openProject, editProject } from '@/stores/projectTabs'
import { openView } from '@/stores/workspace'
import { projectFilter } from '@/stores/filters'
import { relative, fmtShort, fmtMoney, fmtPercent, fmtSignedPercent, fmtCount, fmtSigned, monthName, richParts, t } from '@/utils/format'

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
const greeting = computed(() => t(hour < 12 ? 'demo.home.morning' : hour < 19 ? 'demo.home.afternoon' : 'demo.home.evening'))
const summary = computed(() =>
  richParts('demo.home.summary', {
    tasks: t('demo.home.tasks', { n: fmtCount(dueToday) }),
    projects: t('demo.home.projects', { n: fmtCount(risk.value) }),
  }),
)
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
          ><template v-for="(part, i) in summary" :key="i"
            ><b v-if="part.bold">{{ part.text }}</b
            ><template v-else>{{ part.text }}</template></template
          ></p
        >
      </div>
      <div class="tools">
        <NebulaButton variant="bordered" icon="refresh" :loading="refreshing" @click="refresh">Actualizar</NebulaButton>
        <NebulaButton icon="projects" @click="openView('projects')">Ver proyectos</NebulaButton>
      </div>
    </div>

    <Transition name="fade" mode="out-in">
      <div v-if="loading" key="sk" class="grid skel" aria-busy="true" aria-label="Cargando panel">
        <NebulaCard v-for="n in 4" :key="n" class="s3"
          ><div class="stack"><NebulaSkeleton w="40%" h="var(--sp-3)" /><NebulaSkeleton w="60%" h="34px" /><NebulaSkeleton w="80%" h="var(--sp-3)" /></div
        ></NebulaCard>
        <NebulaCard class="s8"
          ><div class="loadbox"><NebulaLoader :size="64" /><span class="muted">Preparando tus indicadores…</span></div></NebulaCard
        >
        <NebulaCard class="s4"
          ><div class="stack"><NebulaSkeleton h="150px" r="32px" /><NebulaSkeleton w="70%" /></div
        ></NebulaCard>
      </div>

      <div v-else key="ct" class="grid">
        <NebulaCard class="s3 enter" style="--i: 0" v-ctx="cardMenu('Indicador')"
          ><NebulaStat label="Proyectos activos" :value="active">
            <template #icon><NebulaIcon name="projects" :size="20" filled /></template>
            <template #footer
              ><NebulaBadge tone="success" size="sm">{{ t('demo.stat.thisMonth', { value: fmtSigned(3) }) }}</NebulaBadge></template
            >
          </NebulaStat></NebulaCard
        >
        <NebulaCard class="s3 enter" style="--i: 1" v-ctx="cardMenu('Indicador')"
          ><NebulaStat label="Tareas hechas · semana" :value="weeklyActivity.done.reduce((a, b) => a + b)" :series="weeklyActivity.done">
            <template #icon><NebulaIcon name="tasks" :size="20" filled /></template>
            <template #footer
              ><NebulaBadge tone="success" size="sm">{{ fmtSignedPercent(12) }}</NebulaBadge></template
            >
          </NebulaStat></NebulaCard
        >
        <NebulaCard class="s3 enter" style="--i: 2" v-ctx="cardMenu('Indicador')"
          ><NebulaStat label="Ingreso recurrente" :value="fmtMoney(mrr)">
            <template #icon><NebulaIcon name="wallet" :size="20" filled /></template>
            <template #footer
              ><NebulaProgress class="meter" :value="82" label="Avance de la meta mensual" /><small>{{ fmtPercent(82) }} de la meta</small></template
            >
          </NebulaStat></NebulaCard
        >
        <NebulaCard class="s3 enter" style="--i: 3" v-ctx="cardMenu('Indicador')"
          ><NebulaStat label="Entregas a tiempo" :value="fmtPercent(91)">
            <template #icon><NebulaIcon name="target" :size="20" filled /></template>
            <template #footer
              ><NebulaBadge tone="warning" size="sm">{{ t('demo.stat.pointsVs', { value: fmtSigned(-2), month: monthName(10) }) }}</NebulaBadge></template
            >
          </NebulaStat></NebulaCard
        >

        <NebulaCard class="s8 enter" style="--i: 4" title="Entregas planeadas vs. realizadas" v-ctx="cardMenu('Entregas planeadas vs. realizadas')">
          <template #head
            ><NebulaBadge tone="info" size="sm">{{ t('demo.stat.lastMonths', { n: fmtCount(6) }) }}</NebulaBadge></template
          >
          <div class="span-all"
            ><NebulaAreaChart
              :labels="monthlyDelivery.labels"
              :series="[
                { name: 'Planeadas', data: monthlyDelivery.planned },
                { name: 'Entregadas', data: monthlyDelivery.delivered },
              ]"
          /></div>
        </NebulaCard>
        <NebulaCard class="s4 enter" style="--i: 5" title="Distribución de tareas" v-ctx="cardMenu('Distribución de tareas')">
          <div class="span-all"><NebulaDonutChart :items="taskDist" :center="String(tasks.length)" sub="tareas" :size="150" /></div>
        </NebulaCard>

        <NebulaCard class="s7 enter" style="--i: 6" title="Proyectos próximos a vencer" v-ctx="cardMenu('Proyectos próximos a vencer')">
          <template #head><NebulaButton size="sm" variant="bordered" icon="right" @click="openView('projects')">Todos</NebulaButton></template>
          <div class="span-all">
            <button v-for="p in recent" :key="p.id" class="list-row" v-ctx="() => projMenu(p.id)" @click="openProject(p.id)">
              <div class="grow"
                ><div class="ellipsis"
                  ><b>{{ p.name }}</b></div
                ><small class="faint">{{ clientById(p.client).name }} · vence {{ fmtShort(p.due) }}</small></div
              >
              <UserAvatarStack :ids="p.owners" :max="2" :size="28" />
              <div class="pg"
                ><NebulaProgress :value="p.progress" :tone="p.status === 'riesgo' ? 'warning' : p.status === 'bloqueado' ? 'error' : 'primary'" /><small
                  class="mono"
                  >{{ fmtPercent(p.progress) }}</small
                ></div
              >
            </button>
          </div>
        </NebulaCard>
        <NebulaCard class="s5 enter" style="--i: 7" title="Estado de proyectos" v-ctx="cardMenu('Estado de proyectos')">
          <div class="span-all stack">
            <button v-for="c in counts" :key="c.s" class="list-row st" @click="goFilter(c.s === 'planificacion' ? '' : c.s)">
              <NebulaBadge :tone="statusMeta[c.s].tone" :icon="statusMeta[c.s].icon">{{ statusMeta[c.s].label }}</NebulaBadge>
              <div class="grow"><NebulaProgress :value="(c.n / projects.length) * 100" :tone="progressTone(statusMeta[c.s].tone)" /></div>
              <b class="mono">{{ c.n }}</b>
            </button>
          </div>
        </NebulaCard>

        <NebulaCard class="s5 enter" style="--i: 8" title="Actividad semanal" v-ctx="cardMenu('Actividad semanal')">
          <div class="span-all"
            ><NebulaBarChart :labels="weeklyActivity.labels" :a="weeklyActivity.created" :b="weeklyActivity.done" a-name="Creadas" b-name="Hechas"
          /></div>
          <div class="span-all inline lg"
            ><span><i class="d a" />Creadas</span><span><i class="d b" />Hechas</span></div
          >
        </NebulaCard>
        <NebulaCard class="s7 enter" style="--i: 9" title="Actividad reciente" v-ctx="cardMenu('Actividad reciente')">
          <template #head><NebulaButton size="sm" variant="bordered" icon="right" @click="openView('activity')">Ver todo</NebulaButton></template>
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
              <NebulaBadge :tone="activityMeta[a.type].tone" :icon="activityMeta[a.type].icon" size="sm">{{ activityMeta[a.type].label }}</NebulaBadge>
            </div>
          </div>
        </NebulaCard>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.meter {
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
  gap: var(--sp-1);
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
  gap: var(--sp-2);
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
