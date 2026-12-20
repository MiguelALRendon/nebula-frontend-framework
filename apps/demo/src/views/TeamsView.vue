<script setup lang="ts">
import { fmtPercent } from '@/utils/format'
import { NebulaCard, NebulaProgress, NebulaBadge, NebulaIcon, NebulaButton, openMenu, notify } from '@miguelalrendon/ui'
import UserAvatar from '@/components/UserAvatar.vue'
import { teams, users, projects } from '@/data/mock'
import { openView } from '@/stores/workspace'
const tone = (l: number): 'primary' | 'warning' | 'error' | 'success' => (l > 85 ? 'error' : l > 70 ? 'warning' : 'primary')
function memberItems(id: string) {
  const u = users.find((x) => x.id === id)!
  return {
    title: u.name,
    items: [
      { label: 'Copiar correo', icon: 'copy' as const, action: () => notify('info', 'Correo copiado', u.email) },
      { label: 'Ver perfil', icon: 'user' as const, action: () => notify('info', u.name, u.role) },
      { label: 'Enviar mensaje', icon: 'mail' as const, action: () => notify('info', 'Mensaje', `Para ${u.email}`) },
      {
        label: 'Asignar a un proyecto',
        icon: 'userplus' as const,
        action: () => notify('success', 'Asignación pendiente', 'Elige un proyecto desde su detalle.'),
      },
    ],
  }
}
function member(e: MouseEvent, id: string) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const m = memberItems(id)
  openMenu(m.items, r.left, r.bottom + 6, { anchorTop: r.top, title: m.title })
}
</script>

<template>
  <div class="page">
    <div class="page-head enter"
      ><div
        ><h2>Equipos</h2><p>{{ users.length }} personas en {{ teams.length }} equipos</p></div
      ></div
    >
    <div class="grid">
      <NebulaCard
        v-for="(t, i) in teams"
        :key="t.id"
        class="s6 enter"
        :style="{ '--i': i }"
        :columns="1"
        v-ctx="
          () => ({
            title: t.name,
            items: [
              { label: 'Ver proyectos del equipo', icon: 'projects', action: () => openView('projects') },
              { label: 'Ver carga de trabajo', icon: 'stats', action: () => openView('stats') },
            ],
          })
        "
      >
        <div class="span-all stack">
          <div class="inline"
            ><span class="ti"><NebulaIcon :name="t.icon" :size="22" filled /></span
            ><div class="grow"
              ><h3>{{ t.name }}</h3
              ><small class="faint">{{ t.focus }}</small></div
            ><NebulaBadge
              :tone="t.load > 85 ? 'error' : t.load > 70 ? 'warning' : 'success'"
              :icon="t.load > 85 ? 'error' : t.load > 70 ? 'warning' : 'success'"
              >{{ t.load > 85 ? 'Sobrecargado' : t.load > 70 ? 'Alta carga' : 'Con holgura' }}</NebulaBadge
            ></div
          >
          <div
            ><div class="inline between"
              ><small class="muted">Carga de trabajo</small><b class="mono">{{ fmtPercent(t.load) }}</b></div
            ><NebulaProgress thick :value="t.load" :tone="tone(t.load)" label="Carga del equipo"
          /></div>
          <ul class="mem"
            ><li v-for="u in users.filter((x) => x.team === t.id)" :key="u.id" v-ctx="() => memberItems(u.id)"
              ><button @click="member($event, u.id)" :aria-label="`Acciones para ${u.name}`"
                ><UserAvatar :id="u.id" :size="40" /><span
                  ><b>{{ u.name }}</b
                  ><small class="faint">{{ u.role }}</small></span
                ></button
              ></li
            ></ul
          >
          <small class="faint"
            >{{ projects.filter((p) => p.owners.some((o) => users.find((u) => u.id === o)?.team === t.id)).length }} proyectos con participación del
            equipo</small
          >
        </div>
      </NebulaCard>
    </div>
  </div>
</template>

<style scoped>
.ti {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--primary-tint);
  color: var(--s-600);
}
[data-theme='dark'] .ti {
  color: var(--p-300);
}
h3 {
  font-size: var(--fs-lg);
}
small {
  font-size: var(--fs-sm);
}
.between {
  justify-content: space-between;
}
.mem {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: var(--sp-2);
}
.mem button {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  width: 100%;
  padding: var(--sp-2);
  border-radius: var(--r-md);
  text-align: left;
  transition:
    box-shadow var(--dur),
    transform var(--dur-spring) var(--ease-spring);
}
.mem button:hover {
  box-shadow: var(--elev-1);
  transform: translateY(-1px);
}
.mem button:active {
  box-shadow: var(--inset);
  transform: none;
}
.mem button > span:not(.avatar) {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
</style>
