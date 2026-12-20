import type { NavGroup, NavItem } from '@miguelalrendon/ui'

export interface DemoNavItem extends NavItem {
  view?: string
  filter?: string
  children?: DemoNavItem[]
}

export interface DemoNavGroup extends NavGroup {
  items: DemoNavItem[]
}

export const nav: DemoNavGroup[] = [
  {
    label: 'General',
    items: [
      { id: 'home', label: 'Inicio', icon: 'home', view: 'home' },
      { id: 'activity', label: 'Actividad', icon: 'activity', view: 'activity' },
      { id: 'calendar', label: 'Calendario', icon: 'calendar', view: 'calendar' },
    ],
  },
  {
    label: 'Gestión',
    items: [
      {
        id: 'projects',
        label: 'Proyectos',
        icon: 'projects',
        view: 'projects',
        navigable: true,
        expanded: true,
        expandOnSelect: true,
        children: [
          { id: 'p-all', label: 'Todos', view: 'projects', filter: '' },
          { id: 'p-curso', label: 'En curso', view: 'projects', filter: 'curso' },
          { id: 'p-riesgo', label: 'En riesgo', view: 'projects', filter: 'riesgo' },
          { id: 'p-done', label: 'Completados', view: 'projects', filter: 'completado' },
        ],
      },
      { id: 'tasks', label: 'Tareas', icon: 'tasks', view: 'tasks' },
      { id: 'clients', label: 'Clientes', icon: 'clients', view: 'clients' },
      { id: 'teams', label: 'Equipos', icon: 'teams', view: 'teams' },
    ],
  },
  {
    label: 'Análisis',
    items: [
      {
        id: 'reports',
        label: 'Informes',
        icon: 'reports',
        view: 'reports',
        navigable: true,
        expandOnSelect: true,
        children: [
          {
            id: 'r-fin',
            label: 'Financieros',
            children: [
              { id: 'r-ing', label: 'Ingresos mensuales', view: 'reports' },
              { id: 'r-pre', label: 'Presupuestos', view: 'reports' },
            ],
          },
          { id: 'r-op', label: 'Operativos', view: 'reports' },
        ],
      },
      { id: 'stats', label: 'Estadísticas', icon: 'stats', view: 'stats' },
    ],
  },
  {
    label: 'Configuración',
    items: [
      { id: 'prefs', label: 'Preferencias', icon: 'settings', view: 'prefs' },
      { id: 'kit', label: 'Catálogo visual', icon: 'palette', view: 'kit' },
    ],
  },
]
