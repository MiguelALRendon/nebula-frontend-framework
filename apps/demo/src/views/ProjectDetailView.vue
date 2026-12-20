<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import {
  NebulaButton,
  NebulaBadge,
  NebulaCard,
  NebulaField,
  NebulaCheckbox,
  NebulaSegmented,
  NebulaIcon,
  NebulaProgress,
  openMenu,
  notify,
  vTooltip,
} from '@miguelalrendon/ui'
import UserAvatar from '@/components/UserAvatar.vue'
import { projectById, statusMeta, clientById, userById, tasks, taskStatusMeta, activity, activityMeta } from '@/data/mock'
import { editProject, newProject } from '@/stores/projectTabs'
import { closeTab } from '@/stores/workspace'
import { statusMenuItems } from '@/utils/statusMenu'
import { fmtCount, fmtDate, fmtMoney, daysUntil, relative, fmtPercent, t } from '@/utils/format'

const props = defineProps<{ id: string; tabId?: string }>()
const p = computed(() => projectById(props.id))
const cols = ref<1 | 2 | 3>(2)
const rel = computed(() => tasks.filter((t) => t.project === props.id))
const feed = computed(() =>
  activity
    .filter((a) => p.value && a.target === p.value.name)
    .concat(activity.slice(0, 2))
    .slice(0, 4),
)
const newTask = ref('')
const done = computed(() => rel.value.filter((t) => t.status === 'hecha').length)
const R = 46,
  C = 2 * Math.PI * R

function addTask() {
  if (!newTask.value.trim()) return
  tasks.unshift({
    id: `TSK-${3300 + tasks.length}`,
    title: newTask.value.trim(),
    project: props.id,
    assignee: p.value!.owners[0],
    status: 'pendiente',
    due: '2026-12-05',
    priority: 'Media',
  })
  newTask.value = ''
  notify('success', 'Tarea agregada', 'Se creó en estado pendiente.')
}
const statusButton = useTemplateRef('statusButton')
function statusMenu() {
  const r = (statusButton.value!.$el as HTMLElement).getBoundingClientRect()
  openMenu(
    statusMenuItems({
      meta: statusMeta,
      isChecked: (s) => p.value!.status === s,
      pick: (s) => {
        p.value!.status = s
        notify(statusMeta[s].tone, 'Estado actualizado', `Ahora «${statusMeta[s].label}».`)
      },
    }),
    r.left,
    r.bottom + 8,
    { anchorTop: r.top, title: 'Cambiar estado' },
  )
}
function focusAdd() {
  document.querySelector<HTMLInputElement>(`[data-pane="${props.tabId}"] .add input`)?.focus()
}
function moreMenu(e: MouseEvent) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  openMenu(
    [
      { label: 'Nuevo proyecto similar', icon: 'copy', action: newProject },
      { label: 'Compartir enlace', icon: 'share', action: () => notify('info', 'Enlace copiado', `nebula.app/proyectos/${props.id}`) },
      { label: 'Descargar resumen', icon: 'download', action: () => notify('success', 'Resumen descargado', 'resumen-' + props.id + '.pdf (simulado)') },
      { divider: true },
      { label: 'Cerrar detalle', icon: 'close', action: () => closeTab(props.tabId!) },
    ],
    r.right,
    r.bottom + 8,
    { align: 'right', anchorTop: r.top },
  )
}
</script>

<template>
  <div
    v-if="p"
    class="page"
    v-ctx="
      () => ({
        title: p!.id,
        items: [
          { label: 'Editar proyecto', icon: 'edit', action: () => editProject(p!.id) },
          { label: 'Cambiar estado', icon: 'updown', action: statusMenu },
          { label: 'Agregar tarea', icon: 'plus', action: focusAdd },
          { label: 'Compartir enlace', icon: 'share', action: () => notify('info', 'Enlace copiado', `nebula.app/proyectos/${props.id}`) },
          { divider: true },
          { label: 'Cerrar detalle', icon: 'close', action: () => closeTab(props.tabId!) },
        ],
      })
    "
    :data-pane="tabId"
  >
    <div class="page-head enter">
      <div>
        <div class="inline"
          ><span class="mono faint">{{ p.id }}</span
          ><NebulaBadge :tone="statusMeta[p.status].tone" :icon="statusMeta[p.status].icon">{{ statusMeta[p.status].label }}</NebulaBadge
          ><NebulaBadge v-if="p.priority === 'Alta'" tone="error" icon="flag" size="sm">Prioridad alta</NebulaBadge></div
        >
        <h2 style="margin-top: var(--sp-2)">{{ p.name }}</h2>
        <p>{{ clientById(p.client).name }} · {{ clientById(p.client).city }}</p>
      </div>
      <div class="tools">
        <NebulaButton ref="statusButton" variant="bordered" icon="updown" @click="statusMenu">Estado</NebulaButton>
        <NebulaButton icon="edit" @click="editProject(p.id)">Editar</NebulaButton>
        <NebulaButton variant="bordered" icon="more" label="Más acciones" @click="moreMenu" />
      </div>
    </div>

    <div class="grid">
      <div class="s8 stack">
        <NebulaCard title="Información general" :columns="cols" class="enter" style="--i: 1">
          <template #head
            ><NebulaSegmented
              v-model="cols"
              label="Columnas del contenedor"
              :options="[
                { value: 1, label: 'Una columna', icon: 'col1' },
                { value: 2, label: 'Dos columnas', icon: 'col2' },
                { value: 3, label: 'Tres columnas', icon: 'col3' },
              ]"
          /></template>
          <div class="kv"
            ><span class="k">Estado</span
            ><span class="v"
              ><NebulaBadge :tone="statusMeta[p.status].tone" :icon="statusMeta[p.status].icon">{{ statusMeta[p.status].label }}</NebulaBadge></span
            ></div
          >
          <div class="kv"
            ><span class="k">Responsable</span><span class="v inline"><UserAvatar :id="p.owners[0]" :size="30" />{{ userById(p.owners[0]).name }}</span></div
          >
          <div class="kv"
            ><span class="k">Cliente</span><span class="v">{{ clientById(p.client).name }}</span></div
          >
          <div class="kv"
            ><span class="k">Prioridad</span><span class="v">{{ p.priority }}</span></div
          >
          <div class="kv"
            ><span class="k">Inicio</span><span class="v">{{ fmtDate(p.start) }}</span></div
          >
          <div class="kv"
            ><span class="k">Fecha límite</span
            ><span class="v"
              >{{ fmtDate(p.due) }}
              <small class="faint">· {{ daysUntil(p.due) > 0 ? t('demo.due.in', { n: fmtCount(daysUntil(p.due)) }) : t('demo.due.overdue') }}</small></span
            ></div
          >
          <div class="kv"
            ><span class="k">Presupuesto</span><span class="v mono">{{ fmtMoney(p.budget) }}</span></div
          >
          <div class="kv"
            ><span class="k">Identificador</span><span class="v mono">{{ p.id }}</span></div
          >
          <div class="kv"
            ><span class="k">Tareas</span><span class="v">{{ p.tasks }} en total</span></div
          >
        </NebulaCard>

        <NebulaCard variant="simple" class="enter" style="--i: 2">
          <div class="stack"
            ><h3>Descripción</h3><p class="desc">{{ p.description }}</p></div
          >
        </NebulaCard>

        <NebulaCard title="Tareas relacionadas" class="enter" style="--i: 3">
          <template #head
            ><span class="faint small">{{ done }} de {{ rel.length }} hechas</span></template
          >
          <div class="span-all">
            <div
              v-for="t in rel"
              :key="t.id"
              class="list-row"
              :class="{ doneRow: t.status === 'hecha' }"
              v-ctx="
                () => ({
                  title: t.id,
                  items: [
                    {
                      label: t.status === 'hecha' ? 'Reabrir' : 'Marcar como hecha',
                      icon: 'check',
                      action: () => (t.status = t.status === 'hecha' ? 'curso' : 'hecha'),
                    },
                    { label: 'En revisión', icon: 'eye', action: () => (t.status = 'revision') },
                    { label: 'Copiar identificador', icon: 'copy', action: () => notify('info', 'Copiado', t.id) },
                  ],
                })
              "
            >
              <NebulaCheckbox :model-value="t.status === 'hecha'" :label="`Marcar ${t.title}`" @update:model-value="t.status = $event ? 'hecha' : 'curso'" />
              <div class="grow"
                ><div class="ellipsis tt">{{ t.title }}</div
                ><small class="mono faint">{{ t.id }} · vence {{ fmtDate(t.due) }}</small></div
              >
              <UserAvatar :id="t.assignee" :size="28" />
              <NebulaBadge :tone="taskStatusMeta[t.status].tone" :icon="taskStatusMeta[t.status].icon" size="sm">{{
                taskStatusMeta[t.status].label
              }}</NebulaBadge>
            </div>
            <div v-if="!rel.length" class="empty-state"
              ><NebulaIcon name="tasks" :size="30" /><b>Aún no hay tareas</b><span>Agrega la primera para empezar a medir el avance.</span></div
            >
          </div>
          <form class="span-all add" @submit.prevent="addTask"
            ><NebulaField v-model="newTask" placeholder="Nueva tarea para este proyecto…" icon="plus" /><NebulaButton
              type="submit"
              icon="plus"
              :disabled="!newTask.trim()"
              >Agregar</NebulaButton
            ></form
          >
        </NebulaCard>
      </div>

      <div class="s4 stack">
        <NebulaCard title="Progreso" class="enter" style="--i: 2">
          <div class="span-all ring">
            <svg viewBox="0 0 120 120" width="150" role="img" :aria-label="`Progreso ${p.progress} %`">
              <circle cx="60" cy="60" :r="R" class="trk" />
              <circle cx="60" cy="60" :r="R" class="bar" :stroke-dasharray="`${(p.progress / 100) * C} ${C}`" />
              <text x="60" y="64" text-anchor="middle" class="big">{{ fmtPercent(p.progress) }}</text>
              <text x="60" y="80" text-anchor="middle" class="sub">completado</text>
            </svg>
            <NebulaProgress :value="p.progress" thick :tone="p.status === 'riesgo' ? 'warning' : p.status === 'bloqueado' ? 'error' : 'primary'" />
          </div>
        </NebulaCard>
        <NebulaCard title="Equipo asociado" class="enter" style="--i: 3">
          <div class="span-all stack"
            ><div v-for="o in p.owners" :key="o" class="inline"
              ><UserAvatar :id="o" :size="40" /><div class="grow"
                ><b>{{ userById(o).name }}</b
                ><br /><small class="faint">{{ userById(o).role }}</small></div
              ><NebulaButton
                size="sm"
                variant="bordered"
                icon="mail"
                :label="`Escribir a ${userById(o).name}`"
                v-tooltip="'Escribir'"
                @click="notify('info', 'Mensaje', `Se abriría un mensaje para ${userById(o).name}.`)" /></div
          ></div>
        </NebulaCard>
        <NebulaCard title="Actividad" class="enter" style="--i: 4">
          <ol class="span-all tl">
            <li v-for="a in feed" :key="a.id"
              ><span class="dot" :class="activityMeta[a.type].tone"><NebulaIcon :name="activityMeta[a.type].icon" :size="13" /></span
              ><div
                ><p
                  ><b>{{ userById(a.user).name.split(' ')[0] }}</b> {{ a.text }}</p
                ><small class="faint">{{ relative(a.date) }}</small></div
              ></li
            >
          </ol>
        </NebulaCard>
      </div>
    </div>
  </div>
  <div v-else class="empty-state"
    ><NebulaIcon name="folder" :size="40" /><b>Este proyecto ya no existe</b
    ><NebulaButton variant="bordered" @click="closeTab(tabId!)">Cerrar pestaña</NebulaButton></div
  >
</template>

<style scoped>
.small {
  font-size: var(--fs-sm);
}
.desc {
  color: var(--text-2);
  line-height: 1.7;
  max-width: 70ch;
  overflow-wrap: anywhere;
}
.tt {
  font-weight: var(--fw-medium);
}
.doneRow .tt {
  text-decoration: line-through;
  color: var(--text-3);
}
.add {
  display: flex;
  gap: var(--sp-3);
  margin-top: var(--sp-4);
  align-items: flex-start;
}
.add > :first-child {
  flex: 1;
}
.ring {
  display: grid;
  justify-items: center;
  gap: var(--sp-5);
}
.trk {
  fill: none;
  stroke: var(--card-sunken);
  stroke-width: 11;
}
.bar {
  fill: none;
  stroke: url(#ringg);
  stroke: var(--p-500);
  stroke-width: 11;
  stroke-linecap: round;
  transform: rotate(-90deg);
  transform-origin: 60px 60px;
  animation: ring var(--dur-draw) var(--ease-out) both;
}
@keyframes ring {
  from {
    stroke-dasharray: 0 400;
  }
}
.big {
  font-family: var(--font-display);
  font-size: var(--fs-xl);
  font-weight: var(--fw-bold);
  fill: var(--text);
}
.sub {
  font-size: var(--fs-2xs);
  fill: var(--text-3);
}
.ring :deep(.prog) {
  width: 100%;
}
.tl {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  position: relative;
}
.tl li {
  display: flex;
  gap: var(--sp-3);
  position: relative;
}
.tl li:not(:last-child)::before {
  content: '';
  position: absolute;
  left: 14px;
  top: 30px;
  bottom: -16px;
  width: 2px;
  background: var(--divider);
}
.dot {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  flex: none;
  background: var(--card-sunken);
  color: var(--text-2);
}
.dot.info {
  background: var(--info-bg);
  color: var(--info-ic);
}
.dot.success {
  background: var(--success-bg);
  color: var(--success-ic);
}
.dot.warning {
  background: var(--warning-bg);
  color: var(--warning-ic);
}
.tl li > div {
  min-width: 0;
  overflow-wrap: anywhere;
}
.tl p {
  font-size: var(--fs-sm);
}
</style>
