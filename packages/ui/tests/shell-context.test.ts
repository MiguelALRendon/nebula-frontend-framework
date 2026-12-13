import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { computed, defineComponent, h, provide, ref } from 'vue'
import NebulaSidebar from '../src/components/NebulaSidebar.vue'
import NebulaTabStrip from '../src/components/NebulaTabStrip.vue'
import NebulaTopbar from '../src/components/NebulaTopbar.vue'
import { NEBULA_SHELL, useShell, type NebulaShell } from '../src/utils/shell/context'
import type { NavGroup } from '../src/utils/shell/nav'

let views: VueWrapper[] = []
afterEach(() => {
  views.forEach((mounted) => mounted.unmount())
  views = []
})

const nav: NavGroup[] = [{ label: 'General', items: [{ id: 'inicio', label: 'Inicio' }] }]

function fakeShell(overrides: Partial<NebulaShell> = {}): NebulaShell {
  return {
    nav: ref(nav),
    activeNavId: ref('inicio'),
    title: ref('Del contexto'),
    crumbs: ref([{ label: 'Gestión' }]),
    tabs: ref([
      { id: 'inicio', title: 'Inicio' },
      { id: 'b', title: 'B' },
    ]),
    active: ref('inicio'),
    collapsedGroups: ref({}),
    sidebarCollapsed: ref(false),
    mobile: ref(false),
    mobileNavOpen: ref(false),
    select: vi.fn(),
    openMobileNav: vi.fn(),
    ...overrides,
  }
}

function within(shell: NebulaShell, component: unknown, props: Record<string, unknown> = {}) {
  const view = mount(
    defineComponent({
      setup() {
        provide(NEBULA_SHELL, shell)
        return () => h(component as never, props)
      },
    }),
    { attachTo: document.body },
  )
  views.push(view)
  return view
}

describe('contexto de la carcasa', () => {
  it('fuera de un contenedor useShell no devuelve nada y no avisa', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    let found: NebulaShell | undefined = fakeShell()
    views.push(
      mount(
        defineComponent({
          setup() {
            found = useShell()
            return () => null
          },
        }),
      ),
    )
    expect(found).toBeUndefined()
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it('las piezas sueltas funcionan sin contexto', () => {
    views.push(mount(NebulaSidebar), mount(NebulaTopbar), mount(NebulaTabStrip))
    expect(views[0].findAll('.sb-item')).toHaveLength(0)
    expect(views[1].find('h1').exists()).toBe(false)
    expect(views[2].findAll('[role="tab"]')).toHaveLength(0)
  })

  it('el Sidebar toma grupos, activo y contraído del contexto y avisa la elección', async () => {
    const shell = fakeShell()
    const view = within(shell, NebulaSidebar)
    expect(view.find('.sb-item').attributes('aria-current')).toBe('page')
    await view.find('.sb-item').trigger('click')
    expect(shell.select).toHaveBeenCalledWith(nav[0].items[0])
    await view.find('.sb-collapse').trigger('click')
    expect(shell.sidebarCollapsed.value).toBe(true)
  })

  it('las props explícitas ganan al contexto', () => {
    const sidebar = within(fakeShell({ sidebarCollapsed: ref(true), floating: ref(true) }), NebulaSidebar, {
      floating: false,
      collapsed: false,
      groups: [],
    })
    expect(sidebar.find('.n-sidebar').classes()).not.toContain('collapsed')
    expect(sidebar.findAll('.sb-item')).toHaveLength(0)
    const topbar = within(fakeShell({ mobile: ref(true) }), NebulaTopbar, { mobile: false, title: 'Propio', crumbs: [] })
    expect(topbar.find('h1').text()).toBe('Propio')
    expect(topbar.find('.tb-menu').exists()).toBe(false)
    expect(topbar.find('ol').exists()).toBe(false)
    const strip = within(fakeShell(), NebulaTabStrip, { active: 'b' })
    expect(strip.find('[aria-selected="true"]').text()).toBe('B')
  })

  it('un panel flotante del contexto hace flotante al Sidebar', () => {
    const view = within(fakeShell({ floating: computed(() => true), sidebarCollapsed: ref(true) }), NebulaSidebar)
    expect(view.find('.n-sidebar').classes()).toContain('floating')
    expect(view.find('.n-sidebar').classes()).not.toContain('collapsed')
  })

  it('el Topbar toma título, migas y móvil del contexto y abre la navegación', async () => {
    const shell = fakeShell()
    const view = within(shell, NebulaTopbar)
    expect(view.find('h1').text()).toBe('Del contexto')
    expect(view.find('ol').text()).toContain('Gestión')
    shell.mobile.value = true
    await view.vm.$nextTick()
    await view.find('.tb-menu').trigger('click')
    expect(shell.openMobileNav).toHaveBeenCalledOnce()
  })

  it('la tira lee y escribe las pestañas del contexto', async () => {
    const shell = fakeShell()
    const view = within(shell, NebulaTabStrip)
    await view.find('[data-item="b"] .tab').trigger('click')
    expect(shell.active.value).toBe('b')
    await view.find('[data-item="b"] .tab-close').trigger('click')
    expect(shell.tabs.value.map((tab) => tab.id)).toEqual(['inicio'])
    expect(shell.active.value).toBe('inicio')
  })
})
