import { reactive, computed } from 'vue'
import { closeShellTab, openShellTab, type IconName } from '@miguelalrendon/ui'

export interface Tab {
  id: string
  view: string
  title: string
  icon: IconName
  parent?: string
  closable?: boolean
  params?: Record<string, unknown>
}

export const viewMeta: Record<string, { title: string; icon: IconName }> = {
  home: { title: 'Inicio', icon: 'home' },
  activity: { title: 'Actividad', icon: 'activity' },
  calendar: { title: 'Calendario', icon: 'calendar' },
  projects: { title: 'Proyectos', icon: 'projects' },
  tasks: { title: 'Tareas', icon: 'tasks' },
  clients: { title: 'Clientes', icon: 'clients' },
  teams: { title: 'Equipos', icon: 'teams' },
  reports: { title: 'Informes', icon: 'reports' },
  stats: { title: 'Estadísticas', icon: 'stats' },
  prefs: { title: 'Preferencias', icon: 'settings' },
  kit: { title: 'Catálogo visual', icon: 'palette' },
}

export const ws = reactive({
  tabs: [{ id: 'home', view: 'home', title: 'Inicio', icon: 'home', closable: false }] as Tab[],
  active: 'home',
  collapsed: {} as Record<string, boolean>,
})

export const activeTab = computed(() => ws.tabs.find((t) => t.id === ws.active)!)

export function activate(id: string) {
  if (ws.active === id) return
  ws.active = id
  const t = ws.tabs.find((x) => x.id === id)
  if (t?.parent) ws.collapsed[t.parent] = false
}

export function openView(view: string, { activateIt = true } = {}) {
  const m = viewMeta[view]
  if (!ws.tabs.some((t) => t.id === view)) ws.tabs.push({ id: view, view, title: m.title, icon: m.icon })
  if (activateIt) activate(view)
}

export function openDetail(parent: string, id: string, view: string, title: string, icon: IconName, params: Record<string, unknown> = {}) {
  const opened = ws.tabs.find((t) => t.id === id)
  if (opened) opened.title = title
  else ws.tabs = openShellTab(ws.tabs, { id, view, title, icon, parent, params } as Tab) as Tab[]
  ws.collapsed[parent] = false
  activate(id)
}

export function closeTab(id: string) {
  const next = closeShellTab(ws.tabs, ws.active, id)
  ws.tabs = next.tabs as Tab[]
  ws.active = next.active
}
