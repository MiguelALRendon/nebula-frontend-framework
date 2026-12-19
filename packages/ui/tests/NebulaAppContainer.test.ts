import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import NebulaGlassMenu from '../src/components/NebulaGlassMenu.vue'
import NebulaAppContainer from '../src/components/NebulaAppContainer.vue'
import NebulaSidebar from '../src/components/NebulaSidebar.vue'
import NebulaTabStrip from '../src/components/NebulaTabStrip.vue'
import NebulaTopbar from '../src/components/NebulaTopbar.vue'
import { NebulaAppContainer as exported } from '../src/index'
import { closeMenu, menu, openMenu } from '../src/stores/menu'
import { setLocale } from '../src/utils/i18n'
import type { NavGroup } from '../src/utils/shell/nav'
import type { ShellTab } from '../src/utils/shell/tabs'

const DESKTOP = 1280
const TABLET = 900
const PHONE = 500

const resize = async (width: number) => {
  ;(window as unknown as { happyDOM: { setViewport(size: { width: number }): void } }).happyDOM.setViewport({ width })
  await flushPromises()
}

let views: VueWrapper[] = []
afterEach(async () => {
  views.forEach((mounted) => mounted.unmount())
  views = []
  closeMenu()
  setLocale('es')
  await resize(DESKTOP)
})

const nav: NavGroup[] = [
  {
    label: 'General',
    items: [
      { id: 'inicio', label: 'Inicio', icon: 'home' },
      { id: 'proyectos', label: 'Proyectos', icon: 'projects' },
    ],
  },
]
const detail: ShellTab[] = [
  { id: 'proyectos', title: 'Proyectos' },
  { id: 'atlas', title: 'Atlas', parent: 'proyectos' },
]

function render(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const view = mount(NebulaAppContainer, { props: { nav, ...props }, slots, attachTo: document.body })
  views.push(view)
  return view
}
const item = (view: VueWrapper, id: string) => view.find(`.n-sidebar [data-id="${id}"]`)
const tabTitles = (view: VueWrapper) => view.findAll('[role="tab"]').map((tab) => tab.text())
const dialog = () => document.querySelector<HTMLElement>('.drawer-panel')
const press = async (key: string) => {
  document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  await flushPromises()
}
const openDrawer = async (view: VueWrapper) => {
  ;(view.find('.tb-menu').element as HTMLElement).focus()
  await view.find('.tb-menu').trigger('click')
  await flushPromises()
}

describe('NebulaAppContainer', () => {
  it('publica los límites del área de contenido y los actualiza al cambiar de tamaño', async () => {
    const root = document.documentElement
    Object.defineProperty(root, 'clientWidth', { configurable: true, value: 1280 })
    Object.defineProperty(root, 'clientHeight', { configurable: true, value: 800 })
    const view = render()
    const content = view.find('.app-content').element as HTMLElement
    content.getBoundingClientRect = () => ({ left: 300, right: 1260, bottom: 780 }) as DOMRect
    window.dispatchEvent(new Event('resize'))
    await flushPromises()
    const limit = (side: string) => content.style.getPropertyValue(`--shell-content-${side}`)
    expect(['left', 'right', 'bottom'].map(limit)).toEqual(['300px', '20px', '20px'])
    Reflect.deleteProperty(root, 'clientWidth')
    Reflect.deleteProperty(root, 'clientHeight')
  })

  it('se exporta y monta las tres piezas con la región de contenido', () => {
    const view = render()
    expect(exported).toBe(NebulaAppContainer)
    expect(view.findComponent(NebulaSidebar).exists()).toBe(true)
    expect(view.findComponent(NebulaTopbar).exists()).toBe(true)
    expect(view.findComponent(NebulaTabStrip).exists()).toBe(true)
    expect(view.find('main').attributes('aria-label')).toBe('Contenido')
    expect(view.find('h1').exists()).toBe(false)
  })

  it('sin nav ni pestañas no pinta migas ni elementos', () => {
    const view = render({ nav: undefined })
    expect(view.findAll('.sb-item')).toHaveLength(0)
    expect(view.find('ol').exists()).toBe(false)
  })

  it('elegir un ítem abre su pestaña, la marca, cambia el título y avisa', async () => {
    const view = render()
    await item(view, 'proyectos').trigger('click')
    await item(view, 'proyectos').trigger('click')
    expect(tabTitles(view)).toEqual(['Proyectos'])
    expect(item(view, 'proyectos').attributes('aria-current')).toBe('page')
    expect(view.find('h1').text()).toBe('Proyectos')
    expect(view.find('ol').text()).toBe('General')
    expect(view.emitted('navigate')).toHaveLength(2)
    expect(view.emitted('update:active')!.at(-1)).toEqual(['proyectos'])
  })

  it('resolveTab decide la pestaña y con null no abre ninguna', async () => {
    const view = render({ resolveTab: (entry: { id: string }) => (entry.id === 'inicio' ? null : { id: 'otra', title: 'Otra' }) })
    await item(view, 'inicio').trigger('click')
    expect(tabTitles(view)).toEqual([])
    await item(view, 'proyectos').trigger('click')
    expect(tabTitles(view)).toEqual(['Otra'])
    expect(view.emitted('navigate')).toHaveLength(2)
  })

  it('abrir una hija de un grupo colapsado lo expande', async () => {
    const view = render({
      tabs: [{ id: 'proyectos', title: 'Proyectos' }],
      collapsedGroups: { proyectos: true },
      resolveTab: () => ({ id: 'atlas', title: 'Atlas', parent: 'proyectos' }),
    })
    await item(view, 'inicio').trigger('click')
    expect(view.emitted('update:collapsedGroups')!.at(-1)).toEqual([{ proyectos: false }])
  })

  it('con una hija activa marca la madre y añade su miga', async () => {
    const view = render({ tabs: detail, active: 'atlas' })
    expect(item(view, 'proyectos').attributes('aria-current')).toBe('page')
    expect(view.findAll('ol a').map((link) => link.text())).toEqual(['Proyectos'])
    expect(view.find('ol .bc-text').text()).toBe('General')
    expect(view.find('h1').text()).toBe('Atlas')
    await view.find('ol a').trigger('click')
    expect(view.emitted('crumb-click')![0].slice(0, 2)).toEqual([{ id: 'proyectos', label: 'Proyectos' }, 1])
    expect(view.emitted('update:active')!.at(-1)).toEqual(['proyectos'])
  })

  it('la miga de la madre activa su pestaña', async () => {
    const view = render()
    await item(view, 'proyectos').trigger('click')
    await view.setProps({ resolveTab: () => ({ id: 'atlas', title: 'Atlas', parent: 'proyectos' }) })
    await item(view, 'inicio').trigger('click')
    await view.find('ol a').trigger('click')
    expect(view.find('h1').text()).toBe('Proyectos')
  })

  it('la miga de grupo y las migas propias no cambian la pestaña activa', async () => {
    const view = render({ tabs: detail, active: 'atlas' }, { topbar: () => h(NebulaTopbar, { crumbs: [{ id: 'proyectos', label: 'Ajena' }] }) })
    await view.find('ol a').trigger('click')
    expect(view.emitted('update:active')).toBeUndefined()
  })

  it('una pieza con props propias no pisa la carcasa', async () => {
    const own: ShellTab[] = [{ id: 'suelta', title: 'Suelta' }]
    const view = render({ tabs: detail, active: 'atlas' }, { default: () => h(NebulaTabStrip, { class: 'own', tabs: own, active: 'suelta' }) })
    await view.find('.own [data-item="suelta"] [role="tab"]').trigger('click')
    await view.find('.own [data-item="suelta"] .tab-close').trigger('click')
    expect(view.find('h1').text()).toBe('Atlas')
    expect(view.emitted('update:tabs')).toBeUndefined()
    expect(view.emitted('update:active')).toBeUndefined()
  })

  it('activeNavId sustituye al activo derivado y una raíz fuera de nav no da migas', () => {
    const view = render({ tabs: [{ id: 'suelta', title: 'Suelta' }], active: 'suelta', activeNavId: 'inicio' })
    expect(item(view, 'inicio').attributes('aria-current')).toBe('page')
    expect(view.find('ol').exists()).toBe(false)
  })

  it('cerrar la pestaña activa vuelve a la anterior y actualiza el título', async () => {
    const view = render()
    await item(view, 'inicio').trigger('click')
    await item(view, 'proyectos').trigger('click')
    await view.find('[data-item="proyectos"] .tab-close').trigger('click')
    expect(tabTitles(view)).toEqual(['Inicio'])
    expect(view.find('h1').text()).toBe('Inicio')
  })

  it('los espacios propios reciben título y contenido con las pestañas', () => {
    const view = render(
      { tabs: detail, active: 'atlas' },
      {
        title: () => h('h2', 'Mi título'),
        default: ({ tabs, active }: { tabs: ShellTab[]; active: string }) => h('p', { class: 'module' }, `${tabs.length}:${active}`),
      },
    )
    expect(view.find('header h2').text()).toBe('Mi título')
    expect(view.find('h1').exists()).toBe(false)
    expect(view.find('main .module').text()).toBe('2:atlas')
  })

  it('las piezas puestas en sus slots quedan conectadas', async () => {
    const view = render({}, { sidebar: () => h(NebulaSidebar), topbar: () => h(NebulaTopbar), tabs: () => h(NebulaTabStrip) })
    await item(view, 'proyectos').trigger('click')
    expect(tabTitles(view)).toEqual(['Proyectos'])
    expect(view.find('h1').text()).toBe('Proyectos')
  })

  it('dos contenedores anidados no comparten estado', async () => {
    const inner = () => h(NebulaAppContainer, { nav, class: 'inner' })
    const view = render({}, { default: inner })
    await view.find('.inner [data-id="proyectos"]').trigger('click')
    expect(view.find('.inner').findAll('[role="tab"]')).toHaveLength(1)
    expect(view.findAll('[role="tab"]')).toHaveLength(1)
  })

  it('en tableta contrae la barra al entrar y la restaura al salir', async () => {
    const view = render()
    await resize(TABLET)
    expect(view.find('.n-sidebar').classes()).toContain('collapsed')
    await resize(DESKTOP)
    expect(view.find('.n-sidebar').classes()).not.toContain('collapsed')
    expect(view.emitted('update:sidebarCollapsed')).toEqual([[true], [false]])
  })

  it('al montar en tableta arranca contraída', async () => {
    await resize(TABLET)
    const view = render()
    await flushPromises()
    expect(view.find('.n-sidebar').classes()).toContain('collapsed')
  })

  it('en móvil no hay barra fija y el menú abre un diálogo con la barra flotante', async () => {
    await resize(PHONE)
    const view = render()
    expect(view.find('.n-app > .n-sidebar').exists()).toBe(false)
    expect(dialog()).toBeNull()
    await openDrawer(view)
    expect(dialog()!.getAttribute('role')).toBe('dialog')
    expect(dialog()!.getAttribute('aria-modal')).toBe('true')
    expect(dialog()!.getAttribute('aria-label')).toBe('Navegación principal')
    expect(dialog()!.querySelector('.n-sidebar')!.classList).toContain('floating')
    expect(dialog()!.querySelector('.n-sidebar')!.classList).not.toContain('collapsed')
    expect(document.activeElement).toBe(dialog())
    expect(view.find('.n-app').attributes('inert')).toBeDefined()
  })

  it('Esc cierra el panel y devuelve el foco al botón de menú', async () => {
    await resize(PHONE)
    const view = render()
    await openDrawer(view)
    await press('Escape')
    expect(dialog()).toBeNull()
    expect(view.find('.n-app').attributes('inert')).toBeUndefined()
    expect(document.activeElement).toBe(view.find('.tb-menu').element)
  })

  it('Esc con un menú abierto cierra solo el menú y deja el panel', async () => {
    await resize(PHONE)
    const view = render()
    const host = mount(NebulaGlassMenu, { attachTo: document.body })
    await openDrawer(view)
    openMenu([{ label: 'x' }], 0, 0)
    await press('Escape')
    expect(menu.open).toBe(false)
    expect(dialog()).not.toBeNull()
    await press('Escape')
    expect(dialog()).toBeNull()
    host.unmount()
  })

  it('el velo, el botón de cerrar y elegir un ítem cierran el panel', async () => {
    await resize(PHONE)
    const view = render()
    for (const selector of ['.drawer-scrim', '.drawer-close', '.drawer-panel [data-id="proyectos"]']) {
      await openDrawer(view)
      document.querySelector<HTMLElement>(selector)!.click()
      await flushPromises()
      expect(dialog()).toBeNull()
    }
    expect(tabTitles(view)).toEqual(['Proyectos'])
  })

  it('la capa del cajón móvil se declara modal para que los desplegables no la cuenten como ajena', async () => {
    await resize(PHONE)
    const view = render()
    await openDrawer(view)
    expect(document.querySelector('.drawer-layer')!.hasAttribute('data-modal-layer')).toBe(true)
  })

  it('el cajón móvil no despliega ni busca dentro de un ítem deshabilitado', async () => {
    await resize(PHONE)
    const view = render({
      nav: [{ label: 'G', items: [{ id: 'padre', label: 'Padre', disabled: true, children: [{ id: 'secreto', label: 'Secreto' }] }] }],
      activeNavId: 'secreto',
    })
    await openDrawer(view)
    expect(dialog()!.querySelector('[data-id="secreto"]')).toBeNull()
    const input = dialog()!.querySelector<HTMLInputElement>('input[type="search"]')!
    input.value = 'Secreto'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await flushPromises()
    expect(dialog()!.querySelector('[data-id]')).toBeNull()
  })

  it('al dejar de ser móvil cierra el panel y no reaparece', async () => {
    const view = render()
    await resize(PHONE)
    await openDrawer(view)
    await resize(DESKTOP)
    expect(dialog()).toBeNull()
    await resize(PHONE)
    expect(dialog()).toBeNull()
  })

  it('desmontar con el panel abierto no deja restos', async () => {
    await resize(PHONE)
    const view = render()
    await openDrawer(view)
    view.unmount()
    views = []
    expect(dialog()).toBeNull()
  })

  it('usa los textos en inglés', async () => {
    setLocale('en')
    await resize(PHONE)
    const view = render()
    expect(view.find('main').attributes('aria-label')).toBe('Content')
    await openDrawer(view)
    expect(dialog()!.getAttribute('aria-label')).toBe('Main navigation')
    expect(dialog()!.querySelector('.drawer-close')!.getAttribute('aria-label')).toBe('Close navigation')
  })
})
