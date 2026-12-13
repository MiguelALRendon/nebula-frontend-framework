import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import NebulaSplitButton from '../src/components/NebulaSplitButton.vue'
import { NebulaSplitButton as exported } from '../src/index'
import { closeMenu, menu, menuStore } from '../src/stores/menu'
import { setLocale } from '../src/utils/i18n'
import { menuHost, pressKey } from './support/menu-host'

let views: VueWrapper[] = []
beforeEach(() => {
  views = [menuHost()]
})
afterEach(() => {
  closeMenu()
  views.forEach((view) => view.unmount())
  setLocale('es')
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

const action = vi.fn()
const items = [{ label: 'Guardar como', action }]

function render(props: Record<string, unknown> = {}) {
  const view = mount(NebulaSplitButton, { props: { items, label: 'Guardar', ...props }, attachTo: document.body })
  views.push(view)
  return view
}
const main = (view: VueWrapper) => view.find('.sb-main')
const more = (view: VueWrapper) => view.find('.sb-more')

describe('NebulaSplitButton', () => {
  it('se exporta desde el índice', () => {
    expect(exported).toBe(NebulaSplitButton)
  })

  it('agrupa la principal y el chevron', () => {
    const view = render({ icon: 'check' })
    expect(view.find('[role="group"]').attributes('aria-label')).toBe('Guardar')
    expect(view.findAll('[role="group"] > button')).toHaveLength(2)
    expect(main(view).text()).toBe('Guardar')
    expect(main(view).find('svg').exists()).toBe(true)
    expect(more(view).attributes('aria-label')).toBe('Más opciones')
    expect(more(view).attributes('aria-haspopup')).toBe('menu')
    expect(more(view).attributes('aria-expanded')).toBe('false')
    expect([main(view), more(view)].every((part) => part.classes().includes('v-filled'))).toBe(true)
  })

  it('admite el tratamiento delineado y el inglés', () => {
    setLocale('en')
    const view = render({ variant: 'bordered' })
    expect(more(view).classes()).toContain('v-bordered')
    expect(more(view).attributes('aria-label')).toBe('More options')
  })

  it('la principal emite click sin abrir', async () => {
    const view = render()
    await main(view).trigger('click')
    expect(view.emitted('click')).toHaveLength(1)
    expect(menu.open).toBe(false)
  })

  it('el chevron abre alineado al borde del grupo y elegir no emite click', async () => {
    const spy = vi.spyOn(menuStore, 'openMenu')
    const view = render()
    vi.spyOn(view.element, 'getBoundingClientRect').mockReturnValue({ right: 200, top: 6, bottom: 30 } as DOMRect)
    await more(view).trigger('click')
    await flushPromises()
    expect(spy).toHaveBeenCalledWith(expect.any(Array), 200, 34, { align: 'right', anchorTop: 6 })
    expect(more(view).attributes('aria-expanded')).toBe('true')
    await pressKey('ArrowDown')
    await pressKey('Enter')
    expect(action).toHaveBeenCalled()
    expect(view.emitted('click')).toBeUndefined()
    expect(document.activeElement).toBe(more(view).element)
  })

  it('ArrowDown en el chevron abre una sola vez', async () => {
    const spy = vi.spyOn(menuStore, 'openMenu')
    const view = render()
    await more(view).trigger('keydown', { key: 'ArrowDown' })
    await more(view).trigger('keydown', { key: 'ArrowDown' })
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('deshabilitado desactiva ambos segmentos', () => {
    const view = render({ disabled: true })
    expect([main(view), more(view)].every((part) => part.attributes('disabled') !== undefined)).toBe(true)
  })
})
