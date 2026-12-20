<script setup lang="ts">
import { computed, ref } from 'vue'
import { NebulaButton, NebulaBadge, NebulaIcon, NebulaSegmented, openMenu, notify } from '@miguelalrendon/ui'
import UserAvatar from '@/components/UserAvatar.vue'
import { tasks, taskStatusMeta, projectById, type Task } from '@/data/mock'
import { openProject } from '@/stores/projectTabs'
import { statusMenuItems } from '@/utils/statusMenu'
import { fmtShort } from '@/utils/format'
import { useBoardDrag } from '@/utils/boardDrag'

const cols = Object.keys(taskStatusMeta) as Task['status'][]
const mine = ref<'all' | 'u1'>('all')
const list = computed(() => tasks.filter((t) => mine.value === 'all' || t.assignee === mine.value))
function move(t: Task, s: Task['status']) {
  if (t.status !== s) {
    t.status = s
    notify('success', 'Tarea movida', `«${t.title}» → ${taskStatusMeta[s].label}`)
  }
}
const { dragging, over, start } = useBoardDrag((id, column) => {
  const t = tasks.find((x) => x.id === id)
  if (t) move(t, column as Task['status'])
})
function menu(e: MouseEvent, t: Task) {
  e.preventDefault()
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const pressed = e.type === 'click'
  openMenu(
    [
      ...statusMenuItems({ meta: taskStatusMeta, isChecked: (s) => t.status === s, pick: (s) => move(t, s), describe: (_, look) => `Mover a ${look.label}` }),
      { divider: true },
      { label: 'Abrir proyecto', icon: 'external', action: () => openProject(t.project) },
    ],
    pressed ? r.left : e.clientX || r.right,
    pressed ? r.bottom + 6 : e.clientY || r.bottom,
    { anchorTop: pressed ? r.top : undefined, title: t.id },
  )
}
</script>

<template>
  <div class="page">
    <div class="page-head enter"
      ><div><h2>Tareas</h2><p>Arrastra una tarjeta entre columnas, o usa su menú para moverla con el teclado.</p></div>
      <NebulaSegmented
        v-model="mine"
        label="Filtro de asignación"
        :options="[
          { value: 'all', label: 'Todas', textLabel: 'Todas' },
          { value: 'u1', label: 'Mis tareas', textLabel: 'Mis tareas' },
        ]"
    /></div>
    <div class="board">
      <section
        v-for="(s, i) in cols"
        :key="s"
        class="col enter"
        v-ctx="
          () => ({
            title: taskStatusMeta[s].label,
            items: [
              {
                label: 'Nueva tarea en ' + taskStatusMeta[s].label,
                icon: 'plus',
                action: () => notify('info', 'Nueva tarea', 'Las tareas se crean desde el detalle de un proyecto.'),
              },
              {
                label: 'Mover todas a Hecha',
                icon: 'check',
                disabled: s === 'hecha',
                action: () => list.filter((t) => t.status === s).forEach((t) => move(t, 'hecha')),
              },
            ],
          })
        "
        :style="{ '--i': i }"
        :class="{ over: over === s }"
        :aria-label="taskStatusMeta[s].label"
        :data-column="s"
      >
        <header
          ><NebulaBadge :tone="taskStatusMeta[s].tone" :icon="taskStatusMeta[s].icon">{{ taskStatusMeta[s].label }}</NebulaBadge
          ><span class="mono faint">{{ list.filter((t) => t.status === s).length }}</span></header
        >
        <TransitionGroup name="k" tag="div" class="cards">
          <article
            v-for="t in list.filter((x) => x.status === s)"
            :key="t.id"
            class="tc"
            :class="{ drag: dragging === t.id }"
            tabindex="0"
            @pointerdown="start($event, t.id)"
            @contextmenu="menu($event, t)"
            @keydown.enter="openProject(t.project)"
          >
            <div class="th"
              ><p class="tt">{{ t.title }}</p
              ><span class="grip" data-drag-handle aria-hidden="true"><NebulaIcon name="updown" :size="16" /></span
            ></div>
            <button class="proj mono" @click="openProject(t.project)">{{ t.project }} · {{ projectById(t.project)?.name }}</button>
            <footer
              ><UserAvatar :id="t.assignee" :size="28" /><span class="due" :class="{ hi: t.priority === 'Alta' }"
                ><NebulaIcon :name="t.priority === 'Alta' ? 'flag' : 'clock'" :size="13" filled />{{ fmtShort(t.due) }}</span
              ><NebulaButton icon="more" size="sm" variant="bordered" :label="`Acciones de ${t.id}`" @click="menu($event, t)"
            /></footer>
          </article>
        </TransitionGroup>
        <p v-if="!list.some((t) => t.status === s)" class="faint zero">Suelta una tarjeta aquí</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.board {
  display: grid;
  grid-template-columns: repeat(4, minmax(240px, 1fr));
  gap: var(--sp-5);
  overflow-x: auto;
  padding: var(--sp-1) var(--sp-2) var(--sp-6);
  margin: 0 calc(var(--sp-2) * -1);
  scroll-snap-type: x proximity;
  align-items: start;
}
.col {
  border-radius: var(--r-card);
  background: var(--card);
  box-shadow: var(--card-shadow);
  padding: var(--sp-4);
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  min-height: 240px;
  scroll-snap-align: start;
  transition:
    box-shadow var(--dur),
    background var(--dur);
}
.col.over {
  box-shadow: var(--card-shadow), var(--halo-primary);
  background: color-mix(in srgb, var(--primary) 8%, var(--card));
}
.col header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 var(--sp-2);
}
.cards {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
}
.tc {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  padding: var(--sp-4);
  border-radius: var(--r-md);
  background: var(--surface);
  box-shadow: var(--elev-2);
  cursor: grab;
  user-select: none;
  transition:
    box-shadow var(--dur),
    transform var(--dur-lift) var(--ease-spring),
    opacity var(--dur);
}
.tc:hover {
  box-shadow: var(--elev-2-hover);
  transform: translateY(-2px);
}
.tc:active,
.tc.drag {
  cursor: grabbing;
  box-shadow: var(--inset-deep);
  transform: scale(0.98);
  opacity: 0.7;
}
.th {
  display: flex;
  align-items: flex-start;
  gap: var(--sp-2);
}
.grip {
  flex: none;
  display: grid;
  place-items: center;
  min-width: var(--tap);
  min-height: var(--tap);
  color: var(--text-3);
  cursor: grab;
  touch-action: none;
}
.tt {
  flex: 1;
  min-width: 0;
  font-weight: var(--fw-demi);
  line-height: 1.4;
}
.proj {
  min-height: var(--tap);
  text-align: left;
  font-size: var(--fs-xs);
  color: var(--text-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.proj:hover {
  color: var(--link);
  text-decoration: underline;
}
.tc footer {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
}
.due {
  flex: 1;
  display: flex;
  align-items: center;
  gap: var(--sp-1);
  font-size: var(--fs-sm);
  color: var(--text-2);
}
.due.hi {
  color: var(--error-fg);
  font-weight: var(--fw-strong);
}
.zero {
  text-align: center;
  font-size: var(--fs-sm);
  padding: var(--sp-6) 0;
}
.k-enter-active,
.k-leave-active {
  transition:
    opacity var(--dur-settle) var(--ease-spring),
    transform var(--dur-settle) var(--ease-spring);
}
.k-enter-from,
.k-leave-to {
  opacity: 0;
  transform: scale(var(--float-scale));
}
.k-move {
  transition: transform var(--dur-settle) var(--ease-spring);
}
@media (max-width: 720px) {
  .board {
    grid-template-columns: repeat(4, 84%);
  }
}
</style>
