import { openMenu, type MenuItem, notify, theme, toggleTheme } from '@nebula/ui'
import { ui } from '@/stores/ui'
import { activeTab, openView, newProject, closeTab, ws } from '@/stores/workspace'

/** Menú general de la aplicación: aparece con clic derecho en cualquier zona sin menú propio. */
export function installAppContextMenu() {
  document.addEventListener('contextmenu', (e) => {
    if (e.defaultPrevented) return
    if ((e.target as HTMLElement).closest('input,textarea,[contenteditable]')) return
    e.preventDefault()
    const t = activeTab.value
    const items: MenuItem[] = [
      { label: 'Ir a Inicio', icon: 'home', action: () => openView('home') },
      { label: 'Nuevo proyecto', icon: 'addcircle', action: newProject },
      { label: 'Actividad reciente', icon: 'activity', action: () => openView('activity') },
      { divider: true },
      { label: theme.mode === 'dark' ? 'Tema claro' : 'Tema oscuro', icon: theme.mode === 'dark' ? 'sun' : 'moon', hint: 'T', action: toggleTheme },
      { label: ui.sidebarCollapsed ? 'Expandir barra lateral' : 'Contraer barra lateral', icon: ui.sidebarCollapsed ? 'expand' : 'collapse', action: () => (ui.sidebarCollapsed = !ui.sidebarCollapsed) },
      { label: 'Preferencias', icon: 'settings', action: () => openView('prefs') },
      { divider: true },
      { label: 'Actualizar esta vista', icon: 'refresh', action: () => notify('success', 'Vista actualizada', `«${t.title}» muestra los datos más recientes.`) },
      { label: 'Cerrar esta pestaña', icon: 'close', disabled: ws.active === 'home', action: () => closeTab(ws.active) },
    ]
    openMenu(items, e.clientX, e.clientY, { title: 'Nébula · ' + t.title })
  })
}
