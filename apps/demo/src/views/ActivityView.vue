<script setup lang="ts">
import { TODAY_ISO } from '@/data/clock'
import { computed, ref } from 'vue'
import { NCard, NBadge, NButton, NField, NIcon, notify, type IconName } from '@nebula/ui'
import UserAvatar from '@/components/UserAvatar.vue'
import { activity, activityMeta, userById, users, type ActivityItem } from '@/data/mock'
import { dayLabel, relative } from '@/utils/format'
import { projects } from '@/data/mock'
import { openProject } from '@/stores/projectTabs'

const items = ref<ActivityItem[]>([...activity])
const filter = ref<string>('todo')
const types = [['todo', 'Todo', 'layers'], ...Object.entries(activityMeta).map(([k, m]) => [k, m.label, m.icon])] as [string, string, IconName][]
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
    noteErr.value = 'Escribe al menos 3 caracteres.'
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
        <NCard class="enter" style="--i: 1">
          <form class="compose" @submit.prevent="post"
            ><UserAvatar id="u1" :size="44" /><NField
              v-model="note"
              placeholder="Comparte una actualización con tu equipo…"
              :error="noteErr"
              class="grow"
            /><NButton type="submit" icon="send">Publicar</NButton></form
          >
        </NCard>
        <div class="chips" role="group" aria-label="Tipo de actividad">
          <button v-for="t in types" :key="t[0]" class="chip" :class="{ on: filter === t[0] }" :aria-pressed="filter === t[0]" @click="filter = t[0]"
            ><NIcon :name="t[2]" :size="14" :filled="filter === t[0]" />{{ t[1] }}</button
          >
        </div>
        <TransitionGroup tag="div" name="tl" class="stack days">
          <section v-for="[day, list] in groups" :key="day" class="day">
            <h3 class="dl">{{ day }}</h3>
            <ol class="rail">
              <li v-for="a in list" :key="a.id" class="ev" :class="activityMeta[a.type].tone">
                <span class="node"><NIcon :name="activityMeta[a.type].icon" :size="16" filled /></span>
                <article class="bubble" v-ctx="() => evMenu(a)">
                  <header
                    ><UserAvatar :id="a.user" :size="30" /><p
                      ><b>{{ userById(a.user).name }}</b> {{ a.text }} <b class="tgt">{{ a.target }}</b></p
                    ></header
                  >
                  <blockquote v-if="a.detail && a.type === 'comentario'">{{ a.detail }}</blockquote>
                  <p v-else-if="a.detail" class="mono det">{{ a.detail }}</p>
                  <footer
                    ><NBadge :tone="activityMeta[a.type].tone" :icon="activityMeta[a.type].icon" size="sm">{{ activityMeta[a.type].label }}</NBadge
                    ><time class="faint">{{ relative(a.date) }}</time></footer
                  >
                </article>
              </li>
            </ol>
          </section>
        </TransitionGroup>
        <div v-if="!shown.length" class="empty-state"><NIcon name="inbox" :size="36" /><b>Nada por aquí todavía</b></div>
      </div>
      <div class="s4 stack">
        <NCard title="Resumen" class="enter" style="--i: 2"
          ><div class="span-all stack"
            ><div v-for="c in counts" :key="c.k" class="inline between"
              ><NBadge :tone="activityMeta[c.k as ActivityItem['type']].tone" :icon="activityMeta[c.k as ActivityItem['type']].icon">{{
                activityMeta[c.k as ActivityItem['type']].label
              }}</NBadge
              ><b class="mono">{{ c.n }}</b></div
            ></div
          ></NCard
        >
        <NCard title="Más activos" class="enter" style="--i: 3"
          ><div class="span-all stack"
            ><div v-for="u in users.slice(0, 5)" :key="u.id" class="inline"
              ><UserAvatar :id="u.id" :size="36" /><div class="grow"
                ><b>{{ u.name }}</b
                ><br /><small class="faint">{{ items.filter((a) => a.user === u.id).length }} movimientos</small></div
              ></div
            ></div
          ></NCard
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
.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: var(--r-pill);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  color: var(--text-2);
  background: var(--surface);
  box-shadow: var(--elev-1);
  transition:
    box-shadow var(--dur),
    transform var(--dur-spring) var(--ease-spring);
}
.chip:hover {
  box-shadow: var(--elev-2);
  transform: translateY(-1px);
}
.chip:active {
  box-shadow: var(--inset);
  transform: none;
}
.chip.on {
  box-shadow: var(--inset);
  color: var(--s-700);
  background: var(--primary-tint);
}
[data-theme='dark'] .chip.on {
  color: var(--p-300);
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
  padding-left: 52px;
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
  left: -52px;
  top: 8px;
  width: 40px;
  height: 40px;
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
  transition: all 480ms var(--ease-out);
}
.tl-leave-active {
  transition: all 160ms;
}
.tl-enter-from,
.tl-leave-to {
  opacity: 0;
  transform: translateY(12px);
}
@media (max-width: 720px) {
  .rail {
    padding-left: 40px;
  }
  .node {
    left: -40px;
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
