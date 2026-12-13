<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { NIcon, NButton, NBadge, openMenu, notify, vTooltip, lastPointer, theme, toggleTheme } from '@nebula/ui'
import UserAvatar from '@/components/UserAvatar.vue'
import { ui } from '@/stores/ui'
import { openProject, newProject } from '@/stores/projectTabs'
import { activeTab, ws, viewMeta, openView } from '@/stores/workspace'
import { projects, clients, me, activity, userById, activityMeta, statusMeta } from '@/data/mock'
import { relative } from '@/utils/format'

defineProps<{ mobile: boolean }>()

const crumbs = computed(() => {
  const t = activeTab.value
  const parent = t.parent ? ws.tabs.find((p) => p.id === t.parent) : null
  const base = viewMeta[parent?.view ?? t.view]?.crumbs ?? []
  return [...base, ...(parent ? [parent.title] : [])]
})

const q = ref(''),
  focus = ref(false)
const blurSoon = () => window.setTimeout(() => (focus.value = false), 150)
const results = computed(() => {
  const s = q.value.trim().toLowerCase()
  if (!s) return { p: [] as typeof projects, c: [] as typeof clients }
  return {
    p: projects.filter((p) => (p.name + p.id).toLowerCase().includes(s)).slice(0, 5),
    c: clients.filter((c) => c.name.toLowerCase().includes(s)).slice(0, 2),
  }
})
function pick(id: string) {
  q.value = ''
  openProject(id)
}
function pickClient() {
  q.value = ''
  openView('clients')
}

const nOpen = ref(false)
const unread = ref(new Set(['a1', 'a2', 'a10']))
const feed = activity.slice(0, 6)
const panelPos = ref({ right: 24, top: 80 })
let bell: HTMLElement | null = null
function onPanelKey(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  nOpen.value = false
  bell?.focus()
}
watch(nOpen, (open) => (open ? document.addEventListener : document.removeEventListener)('keydown', onPanelKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onPanelKey))
function toggleN(e: MouseEvent) {
  bell = e.currentTarget as HTMLElement
  const r = bell.getBoundingClientRect()
  panelPos.value = { right: Math.max(12, window.innerWidth - r.right - 8), top: r.bottom + 12 }
  nOpen.value = !nOpen.value
}
function readAll() {
  unread.value.clear()
  notify('success', 'Todo al día', 'Marcaste las notificaciones como leídas.')
}

function userMenu(e: MouseEvent) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  openMenu(
    [
      { label: 'Preferencias', icon: 'settings', action: () => openView('prefs') },
      { label: theme.mode === 'dark' ? 'Tema claro' : 'Tema oscuro', icon: theme.mode === 'dark' ? 'sun' : 'moon', hint: 'T', action: toggleTheme },
      {
        label: 'Atajos de teclado',
        icon: 'keyboard',
        action: () => notify('info', 'Atajos', 'Ctrl + K enfoca la búsqueda. Clic derecho en una fila abre sus acciones.'),
      },
      { divider: true },
      {
        label: 'Cerrar sesión',
        icon: 'logout',
        danger: true,
        action: () => notify('warning', 'Sesión de demostración', 'Esta demo no tiene sesión real que cerrar.'),
      },
    ],
    r.right,
    r.bottom + 10,
    { align: 'right', title: me.email },
  )
}
const action = computed(() => {
  const v = activeTab.value.view
  if (v === 'projects') return { label: 'Nuevo proyecto', fn: newProject }
  if (v === 'tasks') return { label: 'Nueva tarea', fn: () => notify('info', 'Nueva tarea', 'En esta demo las tareas se crean desde un proyecto.') }
  if (v === 'clients')
    return { label: 'Nuevo cliente', fn: () => notify('info', 'Nuevo cliente', 'El formulario de cliente reutiliza el patrón del formulario de proyecto.') }
  return null
})
</script>

<template>
  <header class="top">
    <NButton v-if="mobile" icon="menu" variant="bordered" label="Abrir navegación" @click="ui.mobileNav = true" />
    <div class="title">
      <ol v-if="crumbs.length && !mobile" class="crumbs" aria-label="Ruta de navegación">
        <li v-for="c in crumbs" :key="c">{{ c }}<NIcon name="right" :size="12" :stroke="3" /></li>
      </ol>
      <h1>{{ activeTab.title }}</h1>
    </div>

    <div class="search" :class="{ focus }" role="search">
      <NIcon name="search" :size="18" />
      <input
        id="topsearch"
        v-model="q"
        type="search"
        placeholder="Buscar proyectos y clientes…"
        aria-label="Búsqueda contextual"
        @focus="focus = true"
        @blur="blurSoon"
      />
      <kbd v-if="!mobile && !q">Ctrl K</kbd>
      <Transition name="pop">
        <div v-if="focus && q" class="glass results" role="listbox" aria-label="Resultados">
          <button v-for="p in results.p" :key="p.id" role="option" @mousedown.prevent="pick(p.id)"
            ><NIcon name="folder" :size="17" /><span
              >{{ p.name }}<small class="mono">{{ p.id }}</small></span
            ><NBadge :tone="statusMeta[p.status].tone" size="sm">{{ statusMeta[p.status].label }}</NBadge></button
          >
          <button v-for="c in results.c" :key="c.id" role="option" @mousedown.prevent="pickClient()"
            ><NIcon name="clients" :size="17" /><span
              >{{ c.name }}<small>{{ c.sector }}</small></span
            ></button
          >
          <p v-if="!results.p.length && !results.c.length" class="empty">Sin resultados para «{{ q }}».</p>
        </div>
      </Transition>
    </div>

    <div class="actions">
      <NButton v-if="action && !mobile" icon="plus" @click="action.fn">{{ action.label }}</NButton>
      <NButton v-else-if="action" icon="plus" :label="action.label" @click="action.fn" />
      <NButton
        :icon="theme.mode === 'dark' ? 'sun' : 'moon'"
        variant="bordered"
        :label="theme.mode === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
        v-tooltip="theme.mode === 'dark' ? 'Tema claro' : 'Tema oscuro'"
        @click="toggleTheme"
      />
      <span class="bell"
        ><NButton icon="bell" variant="bordered" label="Notificaciones" :aria-expanded="nOpen" @click="toggleN" /><i v-if="unread.size" class="pip">{{
          unread.size
        }}</i></span
      >
      <button class="me" aria-label="Menú de perfil" aria-haspopup="menu" @click="userMenu"><UserAvatar id="u1" :size="44" /></button>
    </div>

    <Teleport to="body">
      <Transition name="fade"><div v-if="nOpen" class="catch" @pointerdown="nOpen = false" /></Transition>
      <Transition name="pop">
        <section
          v-if="nOpen"
          class="glass npanel"
          role="dialog"
          aria-label="Notificaciones"
          :style="{ '--panel-right': panelPos.right + 'px', '--panel-top': panelPos.top + 'px' }"
        >
          <header><h3>Notificaciones</h3><NButton size="sm" variant="bordered" icon="check" @click="readAll">Marcar leídas</NButton></header>
          <ul>
            <li v-for="a in feed" :key="a.id" :class="{ un: unread.has(a.id) }">
              <UserAvatar :id="a.user" :size="36" />
              <div
                ><p
                  ><b>{{ userById(a.user).name.split(' ')[0] }}</b> {{ a.text }} <em>{{ a.target }}</em></p
                ><small><NIcon :name="activityMeta[a.type].icon" :size="12" /> {{ activityMeta[a.type].label }} · {{ relative(a.date) }}</small></div
              >
              <i v-if="unread.has(a.id)" class="udot" aria-label="Sin leer" />
            </li>
          </ul>
        </section>
      </Transition>
    </Teleport>
  </header>
</template>

<style scoped>
.top {
  display: flex;
  align-items: center;
  gap: var(--sp-4);
  padding: 0 var(--sp-2);
  min-height: 64px;
}
.title {
  min-width: 0;
  flex: 1 1 auto;
}
.crumbs {
  display: flex;
  gap: 6px;
  font-size: var(--fs-xs);
  color: var(--text-3);
  font-weight: var(--fw-medium);
  margin-bottom: 2px;
}
.crumbs li {
  display: flex;
  align-items: center;
  gap: 6px;
}
h1 {
  font-size: var(--fs-2xl);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.search {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  width: 340px;
  flex: 0 1 340px;
  height: var(--h-control);
  padding: 0 var(--sp-4);
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: var(--inset);
  color: var(--text-3);
  transition:
    box-shadow var(--dur),
    flex-basis var(--dur-swing) var(--ease-out);
}
.search.focus {
  box-shadow: var(--inset), var(--halo-focus);
  color: var(--link);
  flex-basis: 420px;
}
.search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: none;
  color: var(--text);
}
.search input::placeholder {
  color: var(--text-3);
}
kbd {
  font-family: var(--font-mono);
  font-size: var(--fs-2xs);
  color: var(--text-3);
  padding: 3px 8px;
  border-radius: var(--r-pill);
  box-shadow: var(--elev-1);
}
.results {
  position: absolute;
  z-index: var(--z-dropdown);
  left: 0;
  right: 0;
  top: calc(100% + 10px);
  padding: var(--sp-2);
  border-radius: var(--r-md);
  transform-origin: top;
}
.results button {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px 14px;
  border-radius: var(--r-sm);
  text-align: left;
  color: var(--text);
}
.results button:hover {
  background: var(--glass-hover);
}
.results span {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
small {
  color: var(--text-3);
  font-size: var(--fs-xs);
}
.empty {
  padding: 14px;
  color: var(--text-2);
  font-size: var(--fs-sm);
}
.actions {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
}
.bell {
  position: relative;
  display: inline-flex;
}
.pip {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: var(--r-pill);
  background: var(--filled-danger-bg);
  color: var(--text-on-danger);
  font-size: var(--fs-2xs);
  font-weight: var(--fw-heavy);
  font-style: normal;
  display: grid;
  place-items: center;
  pointer-events: none;
  animation: pop var(--dur-pop) var(--ease-spring);
}
.me {
  border-radius: 50%;
  transition: transform var(--dur-spring) var(--ease-spring);
}
.me:hover {
  transform: scale(1.06);
}
.me:active {
  transform: scale(var(--press-scale));
}
.catch {
  position: fixed;
  inset: 0;
  z-index: calc(var(--z-panel) - 1);
}
.npanel {
  --panel-w: min(420px, calc(100vw - 2 * var(--sp-3)));
  position: fixed;
  z-index: var(--z-panel);
  right: min(var(--panel-right), calc(100vw - var(--panel-w) - var(--sp-3)));
  width: var(--panel-w);
  max-height: calc(100dvh - var(--panel-top) - var(--sp-3));
  overflow-y: auto;
  overscroll-behavior: contain;
  top: var(--panel-top);
  border-radius: var(--r-card);
  padding: var(--sp-5);
  transform-origin: top right;
  background: var(--glass-bg-strong);
}
.npanel header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--sp-3);
}
.npanel h3 {
  font-size: var(--fs-lg);
}
.npanel li {
  position: relative;
  display: flex;
  gap: 12px;
  padding: 12px;
  border-radius: var(--r-md);
  align-items: flex-start;
}
.npanel li.un {
  background: var(--primary-tint);
}
.npanel p {
  font-size: var(--fs-sm);
  line-height: 1.4;
}
em {
  font-style: normal;
  font-weight: var(--fw-strong);
}
.npanel small {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 3px;
}
.udot {
  position: absolute;
  right: 14px;
  top: 16px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary-lo);
}
@media (max-width: 1100px) {
  .search {
    flex-basis: 200px;
    width: 200px;
    min-width: 120px;
  }
  .search.focus {
    flex-basis: 260px;
  }
  kbd {
    display: none;
  }
}
@media (max-width: 720px) {
  .top {
    flex-wrap: wrap;
    gap: var(--sp-3);
    padding: 0;
  }
  .title {
    order: 2;
    flex-basis: 100%;
  }
  h1 {
    font-size: var(--fs-xl);
  }
  .search,
  .search.focus {
    order: 3;
    flex: 1 1 100%;
    width: auto;
  }
  .actions {
    margin-left: auto;
    gap: var(--sp-2);
  }
  .top > :first-child {
    order: 0;
  }
}
</style>
