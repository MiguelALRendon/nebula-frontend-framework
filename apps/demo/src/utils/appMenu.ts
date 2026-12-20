import { openMenu, type MenuItem, notify, theme, toggleTheme } from '@miguelalrendon/ui'
import { me } from '@/data/mock'
import { ui } from '@/stores/ui'
import { newProject } from '@/stores/projectTabs'
import { activeTab, openView, closeTab, ws } from '@/stores/workspace'

export function installAppContextMenu(): () => void {
  const onContextMenu = (e: MouseEvent) => {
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
      {
        label: ui.sidebarCollapsed ? 'Expandir barra lateral' : 'Contraer barra lateral',
        icon: ui.sidebarCollapsed ? 'expand' : 'collapse',
        action: () => (ui.sidebarCollapsed = !ui.sidebarCollapsed),
      },
      { label: 'Preferencias', icon: 'settings', action: () => openView('prefs') },
      { divider: true },
      {
        label: 'Actualizar esta vista',
        icon: 'refresh',
        action: () => notify('success', 'Vista actualizada', `«${t.title}» muestra los datos más recientes.`),
      },
      { label: 'Cerrar esta pestaña', icon: 'close', disabled: ws.active === 'home', action: () => closeTab(ws.active) },
    ]
    openMenu(items, e.clientX, e.clientY, { title: 'Nébula · ' + t.title })
  }
  document.addEventListener('contextmenu', onContextMenu)
  return () => document.removeEventListener('contextmenu', onContextMenu)
}

export function openUserMenu(e: MouseEvent): void {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  openMenu(
    [
      { label: 'Preferencias', icon: 'settings', action: () => openView('prefs') },
      { label: theme.mode === 'dark' ? 'Tema claro' : 'Tema oscuro', icon: theme.mode === 'dark' ? 'sun' : 'moon', hint: 'T', action: toggleTheme },
      {
        label: 'Atajos de teclado',
        icon: 'keyboard',
        action: () => notify('info', 'Atajos', 'Ctrl + K abre la paleta de comandos. Clic derecho en una fila abre sus acciones.'),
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
    { align: 'right', anchorTop: r.top, title: me.email },
  )
}
