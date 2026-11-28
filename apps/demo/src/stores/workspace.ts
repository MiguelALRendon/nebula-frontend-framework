import { reactive, computed } from 'vue'
import { type IconName } from '@nebula/ui'

export interface Tab { id: string; view: string; title: string; icon: IconName; parent?: string; params?: Record<string, any> }

export const viewMeta: Record<string, { title: string; icon: IconName; crumbs: string[] }> = {
  home: { title: 'Inicio', icon: 'home', crumbs: ['General'] },
  activity: { title: 'Actividad', icon: 'activity', crumbs: ['General'] },
  calendar: { title: 'Calendario', icon: 'calendar', crumbs: ['General'] },
  projects: { title: 'Proyectos', icon: 'projects', crumbs: ['Gestión'] },
  tasks: { title: 'Tareas', icon: 'tasks', crumbs: ['Gestión'] },
  clients: { title: 'Clientes', icon: 'clients', crumbs: ['Gestión'] },
  teams: { title: 'Equipos', icon: 'teams', crumbs: ['Gestión'] },
  reports: { title: 'Informes', icon: 'reports', crumbs: ['Análisis'] },
  stats: { title: 'Estadísticas', icon: 'stats', crumbs: ['Análisis'] },
  prefs: { title: 'Preferencias', icon: 'settings', crumbs: ['Configuración'] },
  kit: { title: 'Catálogo visual', icon: 'palette', crumbs: ['Configuración'] },
}

export const ws = reactive({
  tabs: [{ id: 'home', view: 'home', title: 'Inicio', icon: 'home' }] as Tab[],
  active: 'home',
  collapsed: {} as Record<string, boolean>,
  order: 0, // dirección de la última transición (para el movimiento líquido)
})

export const activeTab = computed(() => ws.tabs.find((t) => t.id === ws.active)!)
export const childrenOf = (id: string) => ws.tabs.filter((t) => t.parent === id)

export function activate(id: string) {
  if (ws.active === id) return
  const from = ws.tabs.findIndex((t) => t.id === ws.active), to = ws.tabs.findIndex((t) => t.id === id)
  ws.order = to > from ? 1 : -1
  ws.active = id
  const t = ws.tabs.find((x) => x.id === id)
  if (t?.parent) ws.collapsed[t.parent] = false
}

export function openView(view: string) {
  const m = viewMeta[view]
  if (!ws.tabs.some((t) => t.id === view)) ws.tabs.push({ id: view, view, title: m.title, icon: m.icon })
  activate(view)
}

/** Abre un detalle como pestaña hija de la lista madre (§9.3). Se inserta tras el último hijo del grupo. */
export function openDetail(parent: string, id: string, view: string, title: string, icon: IconName, params: Record<string, any> = {}) {
  if (!ws.tabs.some((t) => t.id === id)) {
    const pIdx = ws.tabs.findIndex((t) => t.id === parent)
    let at = pIdx + 1
    while (ws.tabs[at]?.parent === parent) at++
    ws.tabs.splice(at, 0, { id, view, title, icon, parent, params })
  }
  ws.collapsed[parent] = false
  activate(id)
}

export function closeTab(id: string) {
  const idx = ws.tabs.findIndex((t) => t.id === id)
  if (idx < 0 || id === 'home') return
  const doomed = new Set([id, ...childrenOf(id).map((c) => c.id)])
  const parent = ws.tabs[idx].parent
  const wasActive = doomed.has(ws.active)
  ws.tabs = ws.tabs.filter((t) => !doomed.has(t.id))
  if (wasActive) ws.active = parent ?? ws.tabs[Math.max(0, idx - 1)]?.id ?? 'home'
}

export function toggleGroup(parent: string) {
  ws.collapsed[parent] = !ws.collapsed[parent]
  if (ws.collapsed[parent] && ws.tabs.find((t) => t.id === ws.active)?.parent === parent) activate(parent)
}

export function visibleTabs() {
  return ws.tabs.filter((t) => !(t.parent && ws.collapsed[t.parent]))
}

import { projectById } from '@/data/mock'
export function ensureProjectsTab() { if (!ws.tabs.some((t) => t.id === 'projects')) ws.tabs.push({ id: 'projects', view: 'projects', title: 'Proyectos', icon: 'projects' }) }
export function openProject(id: string) {
  ensureProjectsTab()
  openDetail('projects', `project:${id}`, 'projectDetail', projectById(id)?.name ?? id, 'folder', { id })
}
export function newProject() { ensureProjectsTab(); openDetail('projects', 'project:new', 'projectForm', 'Nuevo proyecto', 'addcircle', {}) }
export function editProject(id: string) { ensureProjectsTab(); openDetail('projects', `project-edit:${id}`, 'projectForm', `Editar ${id}`, 'edit', { id }) }

export function closeOthers(id: string) {
  const keep = new Set(['home', id, ...childrenOf(id).map((c) => c.id), ...(ws.tabs.find((t) => t.id === id)?.parent ? [ws.tabs.find((t) => t.id === id)!.parent!] : [])])
  ws.tabs = ws.tabs.filter((t) => keep.has(t.id)); ws.active = id
}
export function closeRight(id: string) {
  const i = ws.tabs.findIndex((t) => t.id === id)
  ws.tabs = ws.tabs.filter((t, j) => j <= i || t.id === 'home')
  if (!ws.tabs.some((t) => t.id === ws.active)) ws.active = id
}
