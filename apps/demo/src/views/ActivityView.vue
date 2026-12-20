<script setup lang="ts">
import { TODAY_ISO } from '@/data/clock'
import { computed, ref } from 'vue'
import { NebulaCard, NebulaBadge, NebulaButton, NebulaChip, NebulaField, NebulaIcon, notify, type NebulaTone } from '@miguelalrendon/ui'
import UserAvatar from '@/components/UserAvatar.vue'
import { activity, activityMeta, projects, userById, users, type ActivityItem } from '@/data/mock'
import { dayLabel, fmtCount, relative, t } from '@/utils/format'
import { openProject } from '@/stores/projectTabs'

const items = ref<ActivityItem[]>([...activity])
const filter = ref<string>('todo')
const types: [string, string, NebulaTone][] = [
  ['todo', 'Todo', 'info'],
  ...Object.entries(activityMeta).map(([k, m]): [string, string, NebulaTone] => [k, m.label, m.tone]),
]
const shown = computed(() => items.value.filter((a) => filter.value === 'todo' || a.type === filter.value))
const groups = computed(() => {
  const g: Record<string, ActivityItem[]> = {}
  for (const a of [...shown.value].sort((x, y) => y.date.localeCompare(x.date))) (g[dayLabel(a.date)] ??= []).push(a)
  return Object.entries(g)
})
const counts = computed(() => Object.keys(activityMeta).map((k) => ({ k, n: items.value.filter((a) => a.type === k).length })))
function evMenu(a: ActivityItem) {
  return {
    title: activityMeta[a.type].label,
    items: [
      {
        label: 'Ir a «' + a.target + '»',
        icon: 'external' as const,
        disabled: !projects.some((p) => p.name === a.target),
        action: () => {
          const p = projects.find((x) => x.name === a.target)
          if (p) openProject(p.id)
        },
      },
      { label: 'Mostrar solo «' + activityMeta[a.type].label + '»', icon: 'filter' as const, action: () => (filter.value = a.type) },
      { label: 'Copiar texto', icon: 'copy' as const, action: () => notify('info', 'Copiado', a.detail ?? a.target) },
      { divider: true },
      {
        label: 'Ocultar este evento',
        icon: 'eye' as const,
        danger: true,
        action: () => {
          items.value = items.value.filter((x) => x.id !== a.id)
        },
      },
    ],
  }
}
const note = ref('')
const noteErr = ref('')
function post() {
  if (note.value.trim().length < 3) {
    noteErr.value = t('demo.val.minChars', { n: fmtCount(3) })
    return
  }
  items.value.unshift({
    id: 'n' + Date.now(),
    type: 'comentario',
    user: 'u1',
    text: 'comentó en',
    target: 'Panel general',
    date: `${TODAY_ISO}T10:00`,
    detail: `«${note.value.trim()}»`,
  })
  note.value = ''
  noteErr.value = ''
  notify('success', 'Comentario publicado')
}
</script>

<template>
  <div class="page">
    <div class="page-head enter"
      ><div><h2>Centro de actividad</h2><p>Lo que ha pasado en tus proyectos, de más reciente a más antiguo.</p></div></div
    >
    <div class="grid">
      <div class="s8 stack">
        <NebulaCard class="enter" style="--i: 1">
          <form class="compose" @submit.prevent="post"
            ><UserAvatar id="u1" :size="44" /><NebulaField
              v-model="note"
              placeholder="Comparte una actualización con tu equipo…"
              :error="noteErr"
              class="grow"
            /><NebulaButton type="submit" icon="send">Publicar</NebulaButton></form
          >
        </NebulaCard>
        <div class="chips" role="group" aria-label="Tipo de actividad">
          <NebulaChip v-for="t in types" :key="t[0]" :tone="t[2]" selectable :selected="filter === t[0]" @update:selected="filter = t[0]">{{
            t[1]
          }}</NebulaChip>
        </div>
        <TransitionGroup tag="div" name="tl" class="stack days">
          <section v-for="[day, list] in groups" :key="day" class="day">
            <h3 class="dl">{{ day }}</h3>
            <ol class="rail">
              <li v-for="a in list" :key="a.id" class="ev" :class="activityMeta[a.type].tone">
                <span class="node"><NebulaIcon :name="activityMeta[a.type].icon" :size="16" filled /></span>
                <article class="bubble" v-ctx="() => evMenu(a)">
                  <header
                    ><UserAvatar :id="a.user" :size="30" /><p
                      ><b>{{ userById(a.user).name }}</b> {{ a.text }} <b class="tgt">{{ a.target }}</b></p
                    ></header
                  >
                  <blockquote v-if="a.detail && a.type === 'comentario'">{{ a.detail }}</blockquote>
                  <p v-else-if="a.detail" class="mono det">{{ a.detail }}</p>
                  <footer
                    ><NebulaBadge :tone="activityMeta[a.type].tone" :icon="activityMeta[a.type].icon" size="sm">{{ activityMeta[a.type].label }}</NebulaBadge
                    ><time class="faint">{{ relative(a.date) }}</time></footer
                  >
                </article>
              </li>
            </ol>
          </section>
        </TransitionGroup>
        <div v-if="!shown.length" class="empty-state"><NebulaIcon name="inbox" :size="36" /><b>Nada por aquí todavía</b></div>
      </div>
      <div class="s4 stack">
        <NebulaCard title="Resumen" class="enter" style="--i: 2"
          ><div class="span-all stack"
            ><div v-for="c in counts" :key="c.k" class="inline between"
              ><NebulaBadge :tone="activityMeta[c.k as ActivityItem['type']].tone" :icon="activityMeta[c.k as ActivityItem['type']].icon">{{
                activityMeta[c.k as ActivityItem['type']].label
              }}</NebulaBadge
              ><b class="mono">{{ c.n }}</b></div
            ></div
          ></NebulaCard
        >
        <NebulaCard title="Más activos" class="enter" style="--i: 3"
          ><div class="span-all stack"
            ><div v-for="u in users.slice(0, 5)" :key="u.id" class="inline"
              ><UserAvatar :id="u.id" :size="36" /><div class="grow"
                ><b>{{ u.name }}</b
                ><br /><small class="faint">{{ items.filter((a) => a.user === u.id).length }} movimientos</small></div
              ></div
            ></div
          ></NebulaCard
        >
      </div>
    </div>
  </div>
</template>

<style scoped>
.compose {
  display: flex;
  gap: var(--sp-3);
  align-items: flex-start;
}
.compose :deep(.field) {
  flex: 1;
}
.chips {
  display: flex;
  gap: var(--sp-2);
  flex-wrap: wrap;
}
.days {
  gap: var(--sp-7);
}
.dl {
  font-size: var(--fs-sm);
  text-transform: capitalize;
  color: var(--text-3);
  font-family: var(--font-ui);
  font-weight: var(--fw-bold);
  letter-spacing: 0.04em;
  margin-bottom: var(--sp-4);
}
.rail {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  padding-left: calc(var(--sp-8) + var(--sp-3));
}
.rail::before {
  content: '';
  position: absolute;
  left: 19px;
  top: 8px;
  bottom: 8px;
  width: 2px;
  border-radius: var(--sp-1);
  background: linear-gradient(var(--divider), var(--divider));
}
.ev {
  position: relative;
  --c: var(--text-2);
  --cb: var(--card-sunken);
}
.ev.info {
  --c: var(--info-ic);
  --cb: var(--info-bg);
}
.ev.success {
  --c: var(--success-ic);
  --cb: var(--success-bg);
}
.ev.warning {
  --c: var(--warning-ic);
  --cb: var(--warning-bg);
}
.node {
  position: absolute;
  left: calc((var(--sp-8) + var(--sp-3)) * -1);
  top: 8px;
  width: var(--sp-8);
  height: var(--sp-8);
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--c);
  background: var(--cb);
  box-shadow: var(--elev-1);
}
.bubble {
  min-width: 0;
  overflow-wrap: anywhere;
  padding: var(--sp-4) var(--sp-5);
  border-radius: var(--r-md);
  background: var(--card);
  box-shadow: var(--card-shadow);
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
}
.bubble header p {
  min-width: 0;
}
.bubble header {
  display: flex;
  gap: var(--sp-3);
  align-items: center;
  font-size: var(--fs-md);
}
.tgt {
  color: var(--link);
}
blockquote {
  margin: 0;
  padding: var(--sp-3) var(--sp-4);
  border-radius: var(--r-md);
  background: var(--card-sunken);
  color: var(--text-2);
  font-size: var(--fs-md);
  line-height: 1.55;
}
.det {
  font-size: var(--fs-sm);
  color: var(--text-2);
}
footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: var(--fs-xs);
}
.between {
  justify-content: space-between;
}
small {
  font-size: var(--fs-xs);
}
.tl-enter-active {
  transition:
    opacity var(--dur-organic) var(--ease-out),
    transform var(--dur-organic) var(--ease-out);
}
.tl-leave-active {
  transition:
    opacity var(--dur),
    transform var(--dur);
}
.tl-enter-from,
.tl-leave-to {
  opacity: 0;
  transform: translateY(var(--sp-3));
}
@media (max-width: 720px) {
  .rail {
    padding-left: var(--sp-8);
  }
  .node {
    left: calc(var(--sp-8) * -1);
    width: 32px;
    height: 32px;
  }
  .rail::before {
    left: 15px;
  }
  .compose {
    flex-wrap: wrap;
  }
  .compose > :nth-child(2) {
    flex-basis: calc(100% - 60px);
  }
}
</style>
