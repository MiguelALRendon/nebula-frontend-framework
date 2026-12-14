import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import NebulaTopbar from '../src/components/NebulaTopbar.vue'
import { NebulaTopbar as exported } from '../src/index'
import { registerIcons } from '../src/icons'
import { setLocale } from '../src/utils/i18n'

let views: VueWrapper[] = []
let view: VueWrapper
afterEach(() => {
  views.forEach((mounted) => mounted.unmount())
  views = []
  setLocale('es')
})

const crumbs = [{ label: 'Gestión' }, { label: 'Proyectos', href: '#proyectos' }]
const results = { 'search-results': ({ query }: { query: string }) => h('button', { class: 'hit' }, `Atlas (${query})`) }

function render(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  view = mount(NebulaTopbar, { props, slots, attachTo: document.body })
  views.push(view)
  return view
}
const input = () => view.find('input')
const panel = () => view.find('[role="dialog"]')
async function write(value: string) {
  await input().trigger('focusin')
  await input().setValue(value)
}

describe('NebulaTopbar', () => {
  it('se exporta desde el índice', () => {
    expect(exported).toBe(NebulaTopbar)
  })

  it('sin props ni slots no deja contenedores vacíos', () => {
    render()
    expect(view.find('ol').exists()).toBe(false)
    expect(view.find('h1').exists()).toBe(false)
    expect(view.find('.tb-end').exists()).toBe(false)
    expect(view.find('.tb-menu').exists()).toBe(false)
    expect(view.find('kbd').exists()).toBe(false)
    expect(input().attributes('id')).toBe('nebula-topbar-search')
    expect(input().attributes('role')).toBeUndefined()
    expect(input().attributes('aria-expanded')).toBeUndefined()
  })

  it('muestra migas como enlaces y el título como único h1', () => {
    render({ crumbs, title: 'Atlas' })
    const links = view.findAll('ol a')
    expect(links.map((link) => [link.text(), link.attributes('href')])).toEqual([['Proyectos', '#proyectos']])
    expect(view.find('nav').attributes('aria-label')).toBe('Ruta de navegación')
    expect(view.find('[aria-current]').exists()).toBe(false)
    expect(view.findAll('h1')).toHaveLength(1)
  })

  it('avisa la miga elegida y solo frena la navegación sin destino', async () => {
    render({ crumbs })
    const prevented: boolean[] = []
    for (const link of view.findAll('ol a')) {
      const event = new MouseEvent('click', { cancelable: true, bubbles: true })
      link.element.dispatchEvent(event)
      prevented.push(event.defaultPrevented)
    }
    expect(prevented).toEqual([false])
    expect(view.emitted('crumb-click')!.map(([crumb, index]) => [crumb, index])).toEqual([[crumbs[1], 1]])
  })

  it('el slot de título sustituye al h1', () => {
    render({ title: 'Atlas' }, { title: () => h('h2', 'Propio') })
    expect(view.find('h1').exists()).toBe(false)
    expect(view.find('h2').text()).toBe('Propio')
  })

  it('en móvil oculta las migas y ofrece el menú', async () => {
    render({ crumbs, mobile: true })
    expect(view.find('ol').exists()).toBe(false)
    await view.find('[aria-label="Abrir navegación"]').trigger('click')
    expect(view.emitted('menu-click')).toHaveLength(1)
    expect(view.find('header').classes()).toContain('mobile')
  })

  it('pinta acciones, usuario y el atajo solo si se pasan', async () => {
    render({ shortcutHint: 'Ctrl K' }, { actions: () => h('button', 'Nuevo'), user: () => h('span', 'AR') })
    expect(view.find('.tb-end').text()).toBe('NuevoAR')
    expect(view.find('kbd').text()).toBe('Ctrl K')
    await input().setValue('a')
    expect(view.find('kbd').exists()).toBe(false)
  })

  it('solo usuario también abre el extremo', () => {
    render({}, { user: () => h('span', 'AR') })
    expect(view.find('.tb-end').text()).toBe('AR')
  })

  it('abre el panel con texto y foco, con los atributos de combobox', async () => {
    render({ searchId: 'buscar' }, results)
    expect(input().attributes('role')).toBe('combobox')
    expect(input().attributes('aria-haspopup')).toBe('dialog')
    expect(input().attributes('aria-expanded')).toBe('false')
    expect(input().attributes('aria-controls')).toBeUndefined()
    await write('pro')
    expect(panel().attributes('id')).toBe('buscar-panel')
    expect(input().attributes('aria-controls')).toBe('buscar-panel')
    expect(input().attributes('aria-expanded')).toBe('true')
    expect(view.find('.hit').text()).toBe('Atlas (pro)')
    expect(view.emitted('update:search')).toEqual([['pro']])
  })

  it('un texto de espacios o un campo sin foco no abren el panel', async () => {
    render({}, results)
    await write('   ')
    expect(panel().exists()).toBe(false)
    render({ search: 'pro' }, results)
    expect(panel().exists()).toBe(false)
  })

  it('sin slot de resultados no hay panel', async () => {
    render()
    await write('pro')
    expect(panel().exists()).toBe(false)
  })

  it('Esc cierra el panel sin borrar y escribir lo reabre', async () => {
    render({}, results)
    await write('pro')
    const event = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true, bubbles: true })
    view.find('.hit').element.dispatchEvent(event)
    await view.vm.$nextTick()
    expect(event.defaultPrevented).toBe(true)
    expect(panel().exists()).toBe(false)
    expect((input().element as HTMLInputElement).value).toBe('pro')
    expect(document.activeElement).toBe(input().element)
    const second = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true, bubbles: true })
    input().element.dispatchEvent(second)
    expect(second.defaultPrevented).toBe(true)
    await input().setValue('proy')
    expect(panel().exists()).toBe(true)
  })

  it('pasar a un resultado no cierra y salir del buscador sí', async () => {
    render({}, results)
    await write('pro')
    await input().trigger('focusout', { relatedTarget: view.find('.hit').element })
    expect(panel().exists()).toBe(true)
    await view.find('.hit').trigger('focusout', { relatedTarget: document.body })
    expect(panel().exists()).toBe(false)
    await input().trigger('focusin')
    expect(panel().exists()).toBe(true)
  })

  it('las flechas recorren en anillo el campo y los resultados', async () => {
    render({}, { 'search-results': () => [h('button', 'Uno'), h('button', 'Dos')] })
    await write('pro')
    const [first, second] = view.findAll('.tb-results button').map((button) => button.element)
    const press = async (key: string) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      document.activeElement!.dispatchEvent(event)
      await view.vm.$nextTick()
      return event.defaultPrevented
    }
    ;(input().element as HTMLInputElement).focus()
    expect(await press('ArrowDown')).toBe(true)
    expect(document.activeElement).toBe(first)
    await press('ArrowDown')
    expect(document.activeElement).toBe(second)
    await press('ArrowDown')
    expect(document.activeElement).toBe(input().element)
    await press('ArrowUp')
    expect(document.activeElement).toBe(second)
    expect(await press('ArrowLeft')).toBe(false)
    expect(panel().exists()).toBe(true)
  })

  it('sin resultados enfocables las flechas siguen siendo del campo', async () => {
    render({}, { 'search-results': () => h('p', 'Nada') })
    await write('pro')
    const event = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
    input().element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })

  it('Enter envía la búsqueda, también vacía, salvo componiendo', async () => {
    render()
    await input().trigger('keydown', { key: 'Enter' })
    await write('atlas')
    await input().trigger('keydown', { key: 'Enter' })
    await input().trigger('keydown', { key: 'Enter', isComposing: true })
    expect(view.emitted('search-submit')).toEqual([[''], ['atlas']])
  })

  it('admite la búsqueda controlada', async () => {
    render({ search: 'uno' })
    await input().setValue('dos')
    expect(view.emitted('update:search')).toEqual([['dos']])
    await view.setProps({ search: 'tres' })
    expect((input().element as HTMLInputElement).value).toBe('tres')
  })

  it('dos instancias usan ids distintos', async () => {
    render({ searchId: 'a', search: 'x' }, results)
    const first = view
    render({ searchId: 'b', search: 'x' }, results)
    await first.find('input').trigger('focusin')
    await view.find('input').trigger('focusin')
    expect([first.find('[role="dialog"]').attributes('id'), view.find('[role="dialog"]').attributes('id')]).toEqual(['a-panel', 'b-panel'])
  })

  it('pinta iconos con y sin registro propio', () => {
    render({ crumbs, mobile: false })
    expect(view.findAll('svg.n-icon')).toHaveLength(3)
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    registerIcons({ search: { render: () => h('i', { class: 'lupa' }) } })
    render()
    expect(view.find('.lupa').exists()).toBe(true)
    warn.mockRestore()
  })

  it('usa el diccionario en inglés', async () => {
    setLocale('en')
    render({ crumbs })
    expect(view.find('nav').attributes('aria-label')).toBe('Breadcrumb')
    await view.setProps({ mobile: true })
    expect(view.find('[aria-label="Open navigation"]').exists()).toBe(true)
    expect(input().attributes('aria-label')).toBe('Search')
  })

  it('permite limpiar la búsqueda con puntero y con Escape', async () => {
    render()
    await write('atlas')
    await view.find('[aria-label="Limpiar búsqueda"]').trigger('click')
    expect((input().element as HTMLInputElement).value).toBe('')
    expect(document.activeElement).toBe(input().element)
    await write('boreal')
    await input().trigger('keydown', { key: 'Escape' })
    expect((input().element as HTMLInputElement).value).toBe('')
    expect(view.emitted('update:search')!.at(-1)).toEqual([''])
  })

  it('con el panel abierto el primer Escape lo cierra y el segundo limpia', async () => {
    render({}, results)
    await write('pro')
    await input().trigger('keydown', { key: 'Escape' })
    expect(panel().exists()).toBe(false)
    expect((input().element as HTMLInputElement).value).toBe('pro')
    await input().trigger('keydown', { key: 'Escape' })
    expect((input().element as HTMLInputElement).value).toBe('')
  })

  it('admite un texto de ejemplo propio y usa el del diccionario por defecto', async () => {
    render()
    expect(input().attributes('placeholder')).toBe('Buscar…')
    await view.setProps({ searchPlaceholder: 'Buscar proyectos' })
    expect(input().attributes('placeholder')).toBe('Buscar proyectos')
  })
})
