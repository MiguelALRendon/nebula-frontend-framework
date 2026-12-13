import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import NebulaPageHeader from '../src/components/NebulaPageHeader.vue'
import { NebulaPageHeader as exported } from '../src/index'
import { setLocale } from '../src/utils/i18n'

let views: VueWrapper[] = []
afterEach(() => {
  views.forEach((view) => view.unmount())
  views = []
  setLocale('es')
})

function render(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
  const view = mount(NebulaPageHeader, { props: { title: 'Pedido 1042', ...props }, slots })
  views.push(view)
  return view
}

const breadcrumb = [{ label: 'Inicio', href: '/inicio' }]

describe('NebulaPageHeader', () => {
  it('se exporta desde el índice', () => {
    expect(exported).toBe(NebulaPageHeader)
  })

  it('solo con título pinta un h1 sin insignia, acciones ni migas', () => {
    const view = render()
    expect(view.element.tagName).toBe('HEADER')
    expect(view.attributes('aria-label')).toBeUndefined()
    expect(view.find('h1').text()).toBe('Pedido 1042')
    expect(view.find('.badge').exists()).toBe(false)
    expect(view.find('[role="group"]').exists()).toBe(false)
    expect(view.find('nav').exists()).toBe(false)
  })

  it('pinta migas, insignia y acciones, sin página actual en las migas', () => {
    const view = render({ breadcrumb, status: { id: 'pagado' } }, { actions: '<button>Guardar</button>' })
    expect(view.findAll('nav a').map((link) => link.text())).toEqual(['Inicio'])
    expect(view.find('[aria-current]').exists()).toBe(false)
    expect(view.find('.badge').text()).toBe('Pagado')
    expect(view.find('[role="group"]').attributes('aria-label')).toBe('Acciones de la pantalla')
    expect(view.find('[role="group"] button').text()).toBe('Guardar')
  })

  it('una lista de migas vacía no pinta la ruta', () => {
    expect(render({ breadcrumb: [] }).find('nav').exists()).toBe(false)
  })

  it('un estado fuera del catálogo conserva la insignia con su texto y avisa', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const view = render({ status: { id: 'en-aduana', label: 'En aduana' } })
    expect(view.find('.badge').text()).toBe('En aduana')
    expect(view.find('.badge').classes()).toContain('t-info')
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('en-aduana'))
  })

  it('un estado desconocido sin texto no pinta insignia y avisa', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(
      render({ status: { id: 'en-aduana' } })
        .find('.badge')
        .exists(),
    ).toBe(false)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('en-aduana'))
  })

  it('usa h2 cuando la carcasa ya pinta el título principal', () => {
    const view = render({ headingLevel: 2 })
    expect(view.find('h1').exists()).toBe(false)
    expect(view.find('h2').text()).toBe('Pedido 1042')
  })

  it.each([
    ['pagado', 'success', 'Pagado'],
    ['en-proceso', 'info', 'En proceso'],
    ['por-vencer', 'warning', 'Por vencer'],
    ['rechazado', 'error', 'Rechazado'],
  ])('el estado %s lleva tono %s, icono y texto', (id, tone, label) => {
    const badge = render({ status: { id } }).find('.badge')
    expect(badge.classes()).toContain(`t-${tone}`)
    expect(badge.find('svg').exists()).toBe(true)
    expect(badge.text()).toBe(label)
  })

  it('label sustituye solo el texto del estado', () => {
    const badge = render({ status: { id: 'pagado', label: 'Liquidada' } }).find('.badge')
    expect(badge.text()).toBe('Liquidada')
    expect(badge.classes()).toContain('t-success')
  })

  it('un sub-estado desconocido no pinta insignia', () => {
    expect(
      render({ status: { id: 'inventado' } })
        .find('.badge')
        .exists(),
    ).toBe(false)
  })

  it('los slots status y breadcrumb sustituyen lo propio', () => {
    const view = render({ breadcrumb, status: { id: 'pagado' } }, { status: '<span class="mio">Mío</span>', breadcrumb: '<p class="ruta">Ruta</p>' })
    expect(view.find('.mio').exists()).toBe(true)
    expect(view.find('.ruta').exists()).toBe(true)
    expect(view.find('.badge').exists()).toBe(false)
    expect(view.find('nav').exists()).toBe(false)
  })

  it('traduce la etiqueta de acciones y el estado al inglés', () => {
    setLocale('en')
    const view = render({ status: { id: 'pagado' } }, { actions: '<button>Save</button>' })
    expect(view.find('[role="group"]').attributes('aria-label')).toBe('Screen actions')
    expect(view.find('.badge').text()).toBe('Paid')
  })
})
