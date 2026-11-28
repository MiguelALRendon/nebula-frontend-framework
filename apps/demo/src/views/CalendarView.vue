<script setup lang="ts">
import { computed, ref } from 'vue'
import { NCard, NButton, NBadge } from '@nebula/ui'
import UserAvatar from '@/components/UserAvatar.vue'
import { tasks, projects, taskStatusMeta } from '@/data/mock'
import { openProject, newProject } from '@/stores/workspace'

const cur = ref(new Date(2026, 10, 1)); const sel = ref('2026-11-20')
const label = computed(() => cur.value.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }))
const cells = computed(() => {
  const y = cur.value.getFullYear(), m = cur.value.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate()
  return Array.from({ length: Math.ceil((first + days) / 7) * 7 }, (_, i) => { const d = i - first + 1; if (d < 1 || d > days) return null; const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`; return { d, iso } })
})
const on = (iso: string) => ({ t: tasks.filter((t) => t.due === iso), p: projects.filter((p) => p.due === iso) })
const picked = computed(() => on(sel.value))
const dayMenu = (iso: string) => ({ title: new Date(iso + 'T12:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long' }), items: [
  { label: 'Ver vencimientos', icon: 'eye' as const, action: () => (sel.value = iso) },
  { label: on(iso).t.length + ' tareas · ' + on(iso).p.length + ' entregas', icon: 'tasks' as const, disabled: true },
  { divider: true }, { label: 'Nuevo proyecto con fecha límite', icon: 'addcircle' as const, action: newProject },
  { label: 'Ir a hoy', icon: 'calendar' as const, action: () => { cur.value = new Date(2026, 10, 1); sel.value = '2026-11-20' } },
] })
const step = (n: number) => (cur.value = new Date(cur.value.getFullYear(), cur.value.getMonth() + n, 1))
</script>

<template>
  <div class="page">
    <div class="page-head enter"><div><h2>Calendario</h2><p>Vencimientos de tareas y entregas de proyectos.</p></div>
      <div class="tools"><NButton icon="left" variant="bordered" label="Mes anterior" @click="step(-1)" /><b class="month">{{ label }}</b><NButton icon="right" variant="bordered" label="Mes siguiente" @click="step(1)" /><NButton variant="bordered" @click="cur = new Date(2026, 10, 1); sel = '2026-11-20'">Hoy</NButton></div></div>
    <div class="grid">
      <NCard class="s8 enter" style="--i:1">
        <div class="cal span-all" role="grid" :aria-label="label">
          <span v-for="d in ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']" :key="d" class="dow" role="columnheader">{{ d }}</span>
          <template v-for="(c, i) in cells" :key="i">
            <span v-if="!c" class="blank" />
            <button v-else class="day" role="gridcell" v-ctx="() => dayMenu(c.iso)" :class="{ sel: sel === c.iso, today: c.iso === '2026-11-20' }" :aria-label="`${c.d}, ${on(c.iso).t.length} tareas`" :aria-pressed="sel === c.iso" @click="sel = c.iso">
              <span class="n">{{ c.d }}</span>
              <span class="dots"><i v-for="t in on(c.iso).t.slice(0, 3)" :key="t.id" :class="taskStatusMeta[t.status].tone" /><i v-for="p in on(c.iso).p" :key="p.id" class="prj" /></span>
            </button>
          </template>
        </div>
      </NCard>
      <NCard class="s4 enter" style="--i:2" :title="new Date(sel + 'T12:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })">
        <div class="span-all stack">
          <div v-for="p in picked.p" :key="p.id" class="list-row"><NBadge tone="info" icon="flag" size="sm">Entrega</NBadge><button class="grow lk" @click="openProject(p.id)">{{ p.name }}</button></div>
          <div v-for="t in picked.t" :key="t.id" class="list-row"><UserAvatar :id="t.assignee" :size="30" /><div class="grow"><b>{{ t.title }}</b><br /><small class="mono faint">{{ t.id }}</small></div><NBadge :tone="taskStatusMeta[t.status].tone" :icon="taskStatusMeta[t.status].icon" size="sm">{{ taskStatusMeta[t.status].label }}</NBadge></div>
          <p v-if="!picked.t.length && !picked.p.length" class="muted">Sin vencimientos este día. Un buen día para adelantar trabajo.</p>
        </div>
      </NCard>
    </div>
  </div>
</template>

<style scoped>
.month { min-width: 150px; text-align: center; font-family: var(--font-display); } .month::first-letter { text-transform: uppercase; }
.cal { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; } .dow { text-align: center; font-size: var(--fs-xs); font-weight: 650; text-transform: uppercase; letter-spacing: 0.07em; color: var(--text-3); padding-bottom: 6px; }
.day { aspect-ratio: 1 / 0.82; border-radius: 22px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; background: var(--surface); box-shadow: var(--elev-1); transition: box-shadow var(--dur), transform 360ms var(--ease-spring); min-height: 56px; }
.day:hover { box-shadow: var(--elev-2); transform: translateY(-2px); } .day:active { box-shadow: var(--inset); transform: none; } .day.sel { box-shadow: var(--inset), 0 0 0 2px var(--primary-lo); background: var(--primary-tint); } .day.today .n { background: var(--filled-bg); color: var(--text-on-primary); }
.n { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; font-weight: 600; } .dots { display: flex; gap: 3px; height: 8px; } .dots i { width: 7px; height: 7px; border-radius: 50%; background: var(--text-3); }
.dots i.info { background: var(--info-em); } .dots i.success { background: var(--success-em); } .dots i.warning { background: var(--warning-em); } .dots i.prj { border-radius: 2px; background: var(--s-600); }
.lk { text-align: left; font-weight: 600; } .lk:hover { color: var(--link); text-decoration: underline; } small { font-size: var(--fs-xs); }
@media (max-width: 720px) { .cal { gap: 3px; } .day { aspect-ratio: 1; min-height: 44px; border-radius: 16px; } .n { width: 26px; height: 26px; font-size: var(--fs-sm); } .month { min-width: 120px; } }
</style>
