import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import NebulaTabs from '../src/components/NebulaTabs.vue'
import { NebulaTabs as exported } from '../src/index'
import { setLocale } from '../src/utils/i18n'

let views: VueWrapper[] = []
afterEach(() => {
  views.forEach((view) => view.unmount())
  views = []
  setLocale('es')
  vi.restoreAllMocks()
})

const items = [
  { id: 'a', label: 'Uno', icon: 'eye' as const },
  { id: 'b', label: 'Dos', disabled: true },
  { id: 'c', label: 'Tres' },
]
const slots = { 'panel-a': () => h('p', 'Panel A'), 'panel-c': () => h('p', 'Panel C') }

function render(props: Record<string, unknown> = {}) {
  const view = mount(NebulaTabs, { props: { items, modelValue: 'a', ...props }, slots, attachTo: document.body })
  views.push(view)
  return view
}
const tabs = (view: VueWrapper) => view.findAll('[role="tab"]')
const states = (view: VueWrapper) => tabs(view).map((tab) => [tab.attributes('aria-selected'), tab.attributes('tabindex')])

describe('NebulaTabs', () => {
  it('se exporta desde el índice', () => {
    expect(exported).toBe(NebulaTabs)
  })

  it('pinta pestañas, la activa y solo su panel', () => {
    const view = render()
    expect(tabs(view).map((tab) => tab.text())).toEqual(['Uno', 'Dos', 'Tres'])
    expect(states(view)).toEqual([
      ['true', '0'],
      ['false', '-1'],
      ['false', '-1'],
    ])
    const panel = view.find('[role="tabpanel"]')
    expect(panel.text()).toBe('Panel A')
    expect(view.findAll('[role="tabpanel"]')).toHaveLength(1)
    expect(tabs(view)[0].attributes('aria-controls')).toBe(panel.attributes('id'))
    expect(panel.attributes('aria-labelledby')).toBe(tabs(view)[0].attributes('id'))
    expect(tabs(view)[2].attributes('aria-controls')).toBeUndefined()
    expect(view.find('[role="tablist"]').attributes('aria-label')).toBe('Pestañas')
    expect(view.findAll('svg.n-icon')).toHaveLength(1)
  })

  it('clic emite el cambio y en la activa no', async () => {
    const view = render()
    await tabs(view)[0].trigger('click')
    expect(view.emitted('update:modelValue')).toBeUndefined()
    await tabs(view)[2].trigger('click')
    expect(view.emitted('update:modelValue')).toEqual([['c']])
    await view.setProps({ modelValue: 'c' })
    expect(view.find('[role="tabpanel"]').text()).toBe('Panel C')
  })

  it.each([
    ['ArrowRight', 'a', 'c'],
    ['ArrowRight', 'c', 'a'],
    ['ArrowLeft', 'a', 'c'],
    ['ArrowLeft', 'c', 'a'],
    ['Home', 'c', 'a'],
    ['End', 'a', 'c'],
  ])('%s desde %s activa %s saltando deshabilitadas y enfoca', async (key, from, to) => {
    const view = render({ modelValue: from })
    await tabs(view)[items.findIndex((item) => item.id === from)].trigger('keydown', { key })
    expect(view.emitted('update:modelValue')).toEqual([[to]])
    expect(document.activeElement?.getAttribute('data-item')).toBe(to)
  })

  it('otras teclas no hacen nada', async () => {
    const view = render()
    await tabs(view)[0].trigger('keydown', { key: 'x' })
    expect(view.emitted('update:modelValue')).toBeUndefined()
  })

  it.each(['b', 'zz'])('con modelValue %s no habilitado la primera habilitada recibe el tabindex', (modelValue) => {
    const view = render({ modelValue })
    expect(states(view).map(([, index]) => index)).toEqual(['0', '-1', '-1'])
    expect(states(view).map(([selected]) => selected)).toEqual(['false', 'false', 'false'])
    expect(view.find('[role="tabpanel"]').exists()).toBe(false)
  })

  it('dos instancias usan ids distintos', () => {
    const wrapper = mount({ render: () => [h(NebulaTabs, { items, modelValue: 'a' }), h(NebulaTabs, { items, modelValue: 'a' })] })
    views.push(wrapper)
    const ids = wrapper.findAll('[role="tab"]').map((tab) => tab.attributes('id'))
    expect(new Set(ids).size).toBe(6)
  })

  it('el indicador sigue a la activa al cambiar', async () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const left = { a: 10, c: 90 }[this.getAttribute('data-item') as 'a' | 'c'] ?? 0
      return { left, width: 40 } as DOMRect
    })
    const view = render()
    await nextTick()
    await nextTick()
    const liquid = () => (view.find('.pt-liquid').element as HTMLElement).style.transform
    expect(liquid()).toBe('translateX(10px)')
    await view.setProps({ modelValue: 'c' })
    await nextTick()
    expect(liquid()).toBe('translateX(90px)')
  })

  it('desplaza la tira hasta la activa fuera de la vista', async () => {
    const many = Array.from({ length: 60 }, (_, at) => ({ id: `t${at}`, label: `Pestaña ${at}` }))
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const id = this.getAttribute('data-item')
      const left = id ? Number(id.slice(1)) * 100 : 0
      return { left, right: left + (id ? 100 : 300), width: id ? 100 : 300 } as DOMRect
    })
    const view = render({ items: many, modelValue: 't0' })
    const scroll = vi.fn()
    ;(view.find('.pt-strip').element as HTMLElement).scrollBy = scroll
    await view.setProps({ modelValue: 't59' })
    await nextTick()
    expect(scroll).toHaveBeenCalledWith(expect.objectContaining({ left: 6000 - 300 }))
  })

  it('un id con comillas, espacios o barras no rompe el teclado ni el nombre del panel', async () => {
    const odd = [
      { id: 'a "uno" \\ x', label: 'Uno' },
      { id: "b 'dos'", label: 'Dos' },
    ]
    const errors: unknown[] = []
    const view = mount(NebulaTabs, {
      props: { items: odd, modelValue: odd[0].id },
      attachTo: document.body,
      global: { config: { errorHandler: (error: unknown) => errors.push(error) } },
    })
    views.push(view)
    await tabs(view)[0].trigger('keydown', { key: 'ArrowRight' })
    expect(errors).toEqual([])
    expect(document.activeElement).toBe(tabs(view)[1].element)
    const labelledby = view.find('[role="tabpanel"]').attributes('aria-labelledby')!
    expect(labelledby).not.toMatch(/[\s"]/)
    expect(tabs(view)[0].attributes('id')).toBe(labelledby)
  })

  it('con ids repetidos pinta una sola seleccionada y avisa', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const view = render({ items: [items[0], { id: 'a', label: 'Repetida' }, items[2]] })
    expect(tabs(view).map((tab) => tab.text())).toEqual(['Uno', 'Tres'])
    expect(tabs(view).filter((tab) => tab.attributes('aria-selected') === 'true')).toHaveLength(1)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('NebulaTabs'))
  })

  it('usa el diccionario en inglés', () => {
    setLocale('en')
    expect(render().find('[role="tablist"]').attributes('aria-label')).toBe('Tabs')
  })
})
