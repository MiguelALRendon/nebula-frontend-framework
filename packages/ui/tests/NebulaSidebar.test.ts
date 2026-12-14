import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import NebulaSidebar from '../src/components/NebulaSidebar.vue'
import { NebulaSidebar as exported } from '../src/index'
import { closeMenu, menu } from '../src/stores/menu'
import { registerIcons } from '../src/icons'
import { setLocale } from '../src/utils/i18n'
import type { NavGroup } from '../src/utils/shell/nav'

const groups: NavGroup[] = [
  {
    label: 'General',
    items: [
      { id: 'home', label: 'Inicio', icon: 'home' },
      { id: 'off', label: 'Apagado', disabled: true },
    ],
  },
  {
    label: 'Análisis',
    items: [
      {
        id: 'informes',
        label: 'Informes',
        icon: 'reports',
        navigable: true,
        children: [
          { id: 'fin', label: 'Financieros', children: [{ id: 'ing', label: 'Ingresos mensuales' }] },
          { id: 'op', label: 'Operativos', disabled: true },
        ],
      },
      { id: 'clientes', label: 'Clientes', children: [{ id: 'activos', label: 'Activos' }] },
    ],
  },
]

let view: VueWrapper
afterEach(() => {
  view?.unmount()
  closeMenu()
  setLocale('es')
})

const render = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
  (view = mount(NebulaSidebar, { props: { groups, ...props }, slots, attachTo: document.body }))
const item = (id: string) => view.find(`[data-id="${id}"]`)
const ids = () => view.findAll('[data-id]').map((node) => node.attributes('data-id'))
const byLabel = (label: string) => view.find(`[aria-label="${label}"]`)
const search = async (value: string) => view.find('input[type="search"]').setValue(value)

describe('NebulaSidebar', () => {
  it('se controla solo por props, slots y eventos', async () => {
    render({ activeId: 'home' }, { brand: () => h('span', { class: 'own' }, 'Marca') })
    expect(view.find('.own').text()).toBe('Marca')
    await view.setProps({ activeId: 'clientes' })
    expect(item('clientes').attributes('aria-current')).toBe('page')
    await item('home').trigger('click')
    expect(view.emitted('select')).toEqual([[groups[0].items[0]]])
  })

  it('se exporta desde el índice', () => {
    expect(exported).toBe(NebulaSidebar)
  })

  it('sin grupos solo muestra la barra', () => {
    view = mount(NebulaSidebar)
    expect(view.find('nav').attributes('aria-label')).toBe('Navegación principal')
    expect(ids()).toEqual([])
    expect(view.find('.sb-brand').exists()).toBe(false)
  })

  it('muestra grupos y expande por niveles hasta el tercero', async () => {
    render()
    expect(view.findAll('h2').map((node) => node.text())).toEqual(['General', 'Análisis'])
    expect(ids()).toEqual(['home', 'off', 'informes', 'clientes'])
    await byLabel('Expandir Informes').trigger('click')
    await item('fin').trigger('click')
    expect(ids()).toEqual(['home', 'off', 'informes', 'fin', 'ing', 'op', 'clientes'])
    expect(item('fin').attributes('aria-expanded')).toBe('true')
    expect(view.emitted('select')).toBeUndefined()
  })

  it('no pinta un cuarto nivel y avisa en consola', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    render({
      groups: [
        {
          label: 'G',
          items: [{ id: 'a', label: 'A', children: [{ id: 'b', label: 'B', children: [{ id: 'c', label: 'C', children: [{ id: 'd', label: 'D' }] }] }] }],
        },
      ],
      activeId: 'd',
    })
    expect(ids()).toEqual(['a', 'b', 'c'])
    expect(item('c').attributes('aria-expanded')).toBeUndefined()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('d'))
    warn.mockRestore()
  })

  it('expande los ancestros del activo y lo marca', async () => {
    render({ activeId: 'ing' })
    expect(item('ing').attributes('aria-current')).toBe('page')
    await view.setProps({ activeId: 'activos' })
    expect(item('activos').attributes('aria-current')).toBe('page')
  })

  it('con el grupo del activo plegado marca al ancestro', async () => {
    render({ activeId: 'ing' })
    await byLabel('Contraer Informes').trigger('click')
    expect(item('ing').exists()).toBe(false)
    expect(item('informes').classes()).toContain('has-active')
    expect(item('informes').find('.sb-mark').exists()).toBe(true)
  })

  it('un activo inexistente no expande nada', () => {
    render({ activeId: 'nada' })
    expect(view.find('[aria-current]').exists()).toBe(false)
    expect(view.find('.sb-sub').exists()).toBe(false)
  })

  it('emite select en hojas y agrupadores navegables, nunca en deshabilitados', async () => {
    render()
    await item('home').trigger('click')
    await item('informes').trigger('click')
    await item('off').trigger('click')
    expect(view.emitted('select')!.map(([picked]) => (picked as { id: string }).id)).toEqual(['home', 'informes'])
  })

  it('abre de entrada lo marcado como expanded y respeta que se cierre', async () => {
    const [general, analysis] = groups
    const opened = analysis.items.map((entry) => ({ ...entry, expanded: entry.id === 'clientes' }))
    render({ groups: [general, { ...analysis, items: opened }] })
    expect(item('activos').exists()).toBe(true)
    await item('clientes').trigger('click')
    await view.setProps({ groups: [general, { ...analysis, items: [...opened] }] })
    expect(item('activos').exists()).toBe(false)
  })

  it('elegir un agrupador solo lo despliega con expandOnSelect', async () => {
    const [general, analysis] = groups
    render()
    await item('informes').trigger('click')
    expect(item('fin').exists()).toBe(false)
    await view.setProps({ groups: [general, { ...analysis, items: analysis.items.map((entry) => ({ ...entry, expandOnSelect: true })) }] })
    await item('informes').trigger('click')
    expect(item('fin').exists()).toBe(true)
  })

  it('un doble clic en un agrupador lo abre y lo cierra', async () => {
    render()
    await item('clientes').trigger('click')
    await item('clientes').trigger('click')
    expect(item('activos').exists()).toBe(false)
  })

  it('filtra, expande los ancestros y vuelve al estado previo al vaciar', async () => {
    render()
    await search('Ing')
    expect(ids()).toEqual(['informes', 'fin', 'ing'])
    expect(view.emitted('update:search')!.at(-1)).toEqual(['Ing'])
    await search('   ')
    expect(ids()).toEqual(['home', 'off', 'informes', 'clientes'])
  })

  it('avisa cuando nada coincide, sin reaccionar a mayúsculas', async () => {
    render()
    await search('INICIO')
    expect(ids()).toEqual(['home'])
    await search(' zzz ')
    expect(view.find('[role="status"]').text()).toBe('Ningún módulo coincide con «zzz».')
  })

  it('admite la búsqueda controlada', async () => {
    render({ search: 'Ing' })
    expect(ids()).toEqual(['informes', 'fin', 'ing'])
    await search('op')
    expect(view.emitted('update:search')).toEqual([['op']])
    expect(ids()).toEqual(['informes', 'fin', 'ing'])
  })

  it('pinta la marca con el estado contraído', async () => {
    render({}, { brand: ({ collapsed }: { collapsed: boolean }) => h('b', collapsed ? 'N' : 'Nébula') })
    expect(view.find('.sb-brand').text()).toBe('Nébula')
    await byLabel('Contraer barra lateral').trigger('click')
    expect(view.find('.sb-brand').text()).toBe('N')
    expect(view.emitted('update:collapsed')).toEqual([[true]])
  })

  it('contraída muestra solo iconos etiquetados e ignora la búsqueda', async () => {
    render({ collapsed: true, search: 'Ing', activeId: 'ing' })
    expect(view.find('input').exists()).toBe(false)
    expect(view.findAll('h2')).toHaveLength(0)
    expect(ids()).toEqual(['home', 'off', 'informes', 'clientes'])
    expect(item('informes').attributes('aria-label')).toBe('Informes')
    expect(item('informes').attributes('aria-haspopup')).toBe('menu')
    expect(item('informes').classes()).toContain('has-active')
    await byLabel('Expandir barra lateral').trigger('click')
    expect(view.emitted('update:collapsed')).toEqual([[false]])
    expect(view.find('input').exists()).toBe(false)
  })

  it('contraída abre un menú con la rama aplanada y emite select al elegir', async () => {
    render({ collapsed: true })
    await item('informes').trigger('click')
    expect(menu.open).toBe(true)
    expect(menu.title).toBe('Informes')
    expect(menu.items.map((entry) => entry.label ?? '-')).toEqual(['Informes', '-', 'Financieros', '— Ingresos mensuales', 'Operativos'])
    expect(menu.items.map((entry) => !!entry.disabled)).toEqual([false, false, true, false, true])
    menu.items[3].action!()
    expect(view.emitted('select')).toEqual([[groups[1].items[0].children![0].children![0]]])
  })

  it('contraída emite select en una hoja y deshabilita el padre no navegable', async () => {
    render({ collapsed: true })
    await item('home').trigger('click')
    expect(menu.open).toBe(false)
    await item('clientes').trigger('click')
    expect(menu.items[0].disabled).toBe(true)
    expect(view.emitted('select')).toEqual([[groups[0].items[0]]])
  })

  it('la lupa contraída expande y enfoca el campo', async () => {
    render()
    await byLabel('Contraer barra lateral').trigger('click')
    await byLabel('Buscar módulo').trigger('click')
    await nextTick()
    expect(document.activeElement).toBe(view.find('input[type="search"]').element)
  })

  it('flotante ignora el contraído y no ofrece contraer', () => {
    render({ collapsed: true, floating: true })
    expect(view.find('input').exists()).toBe(true)
    expect(view.find('.sb-collapse').exists()).toBe(false)
    expect(view.find('nav').classes()).toContain('floating')
  })

  it('el menú contextual abre y alterna el grupo', async () => {
    render()
    await item('informes').trigger('contextmenu')
    expect(menu.items.map((entry) => entry.label)).toEqual(['Abrir', 'Expandir grupo'])
    menu.items[1].action!()
    await nextTick()
    expect(item('fin').exists()).toBe(true)
    await item('informes').trigger('contextmenu')
    expect(menu.items[1].label).toBe('Contraer grupo')
    menu.items[0].action!()
    expect(view.emitted('select')).toEqual([[groups[1].items[0]]])
    await item('clientes').trigger('contextmenu')
    expect(menu.items.map((entry) => entry.label)).toEqual(['Expandir grupo'])
    await item('fin').trigger('contextmenu')
    expect(menu.items.map((entry) => entry.label)).toEqual(['Expandir grupo'])
  })

  it('pinta iconos registrados y un punto cuando no hay icono', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    registerIcons({ 'mi-icono': { render: () => h('i', { class: 'propio' }) } })
    render({
      groups: [
        {
          label: 'G',
          items: [
            { id: 'a', label: 'A', icon: 'mi-icono' as never },
            { id: 'b', label: 'B' },
          ],
        },
      ],
    })
    expect(item('a').find('.propio').exists()).toBe(true)
    expect(item('b').find('.sb-dot').exists()).toBe(true)
    await view.setProps({ collapsed: true })
    expect(item('a').find('.propio').exists()).toBe(true)
    expect(item('b').find('.sb-dot').exists()).toBe(true)
    warn.mockRestore()
  })

  it('usa el diccionario en inglés', () => {
    setLocale('en')
    render()
    expect(view.find('nav').attributes('aria-label')).toBe('Main navigation')
    expect(byLabel('Expand Informes').exists()).toBe(true)
    expect(byLabel('Collapse sidebar').exists()).toBe(true)
  })

  it('un ítem deshabilitado no ofrece abrirse ni abre menú', async () => {
    render()
    item('off').element.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))
    await nextTick()
    expect(menu.open).toBe(false)
  })

  it('no ejecuta "Abrir" si el ítem se deshabilita con el menú abierto', async () => {
    render()
    await item('home').trigger('contextmenu')
    await view.setProps({ groups: [{ label: 'General', items: [{ id: 'home', label: 'Inicio', icon: 'home', disabled: true }] }] })
    menu.items[0].action!()
    expect(view.emitted('select')).toBeUndefined()
  })

  it('contraída, "Abrir" sobre un agrupador navegable lo elige sin error', async () => {
    render({ collapsed: true })
    await item('informes').trigger('contextmenu')
    expect(menu.items.map((entry) => entry.label)).toEqual(['Abrir'])
    menu.items[0].action!()
    expect(view.emitted('select')).toEqual([[groups[1].items[0]]])
  })

  it('contraída no abre un menú contextual sin opciones', async () => {
    render({ collapsed: true })
    await item('clientes').trigger('contextmenu')
    expect(menu.open).toBe(false)
  })

  it('durante la búsqueda el chevron no altera lo expandido', async () => {
    render()
    await search('Ing')
    expect(byLabel('Contraer Informes').attributes('aria-disabled')).toBe('true')
    await byLabel('Contraer Informes').trigger('click')
    await item('fin').trigger('click')
    await item('informes').trigger('contextmenu')
    expect(menu.items.map((entry) => entry.label)).toEqual(['Abrir'])
    await search('')
    expect(ids()).toEqual(['home', 'off', 'informes', 'clientes'])
  })

  describe('ítem deshabilitado con descendientes', () => {
    const leaf = { id: 'secreto', label: 'Secreto' }
    const branch = (disabled: boolean, navigable?: boolean): NavGroup[] => [
      { label: 'G', items: [{ id: 'padre', label: 'Padre', disabled, navigable, children: [leaf] }] },
    ]
    const nested: NavGroup[] = [
      { label: 'G', items: [{ id: 'raiz', label: 'Raíz', children: [{ id: 'medio', label: 'Medio', disabled: true, children: [leaf] }] }] },
    ]

    it.each([undefined, true])('no se despliega aunque contenga al activo (navigable %s)', (navigable) => {
      render({ groups: branch(true, navigable), activeId: 'secreto' })
      expect(ids()).toEqual(['padre'])
      expect(view.find('[aria-expanded="true"]').exists()).toBe(false)
      expect(item('padre').classes()).toContain('has-active')
    })

    it('se pliega al deshabilitarse estando abierto', async () => {
      render({ groups: branch(false), activeId: 'secreto' })
      expect(ids()).toEqual(['padre', 'secreto'])
      await view.setProps({ groups: branch(true) })
      expect(ids()).toEqual(['padre'])
    })

    it('abre la rama del activo al habilitarse', async () => {
      render({ groups: branch(true), activeId: 'secreto' })
      await view.setProps({ groups: branch(false) })
      expect(ids()).toEqual(['padre', 'secreto'])
    })

    it('la búsqueda no devuelve ni despliega sus descendientes', async () => {
      render({ groups: branch(true) })
      await search('Secreto')
      expect(ids()).toEqual([])
      expect(view.find('[role="status"]').text()).toBe('Ningún módulo coincide con «Secreto».')
      await search('Padre')
      expect(ids()).toEqual(['padre'])
    })

    it('la barra contraída no lista descendientes de un nivel intermedio', async () => {
      render({ collapsed: true, groups: nested })
      await item('raiz').trigger('click')
      expect(menu.items.map((entry) => entry.label ?? '-')).toEqual(['Raíz', '-', 'Medio'])
    })

    it('no elige un descendiente desde un menú abierto antes de deshabilitar el padre', async () => {
      render({ collapsed: true, groups: branch(false) })
      await item('padre').trigger('click')
      await view.setProps({ groups: branch(true) })
      menu.items[2].action!()
      expect(view.emitted('select')).toBeUndefined()
    })
  })
})
