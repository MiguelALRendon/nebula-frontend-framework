import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import NebulaAccordion from '../src/components/NebulaAccordion.vue'
import { NebulaAccordion as exported } from '../src/index'

let views: VueWrapper[] = []
afterEach(() => {
  views.forEach((view) => view.unmount())
  views = []
})

const items = [
  { id: 'a', title: 'Envío' },
  { id: 'b', title: 'Factura', disabled: true },
  { id: 'c', title: 'Notas' },
]

function render(props: Record<string, unknown> = {}) {
  const view = mount(NebulaAccordion, {
    props: { items, modelValue: [], ...props },
    slots: { 'panel-a': () => h('button', 'Dentro') },
    attachTo: document.body,
  })
  views.push(view)
  return view
}
const heads = (view: VueWrapper) => view.findAll('.ac-head')

describe('NebulaAccordion', () => {
  it('se exporta desde el índice', () => {
    expect(exported).toBe(NebulaAccordion)
  })

  it('relaciona cabecera y panel y deja inerte lo cerrado', () => {
    const view = render({ modelValue: ['c'] })
    const panels = view.findAll('[role="region"]')
    expect(view.findAll('h3 > button')).toHaveLength(3)
    expect(heads(view).map((head) => head.attributes('aria-expanded'))).toEqual(['false', 'false', 'true'])
    expect(heads(view)[0].attributes('aria-controls')).toBe(panels[0].attributes('id'))
    expect(panels[0].attributes('aria-labelledby')).toBe(heads(view)[0].attributes('id'))
    expect(panels.map((panel) => panel.element.hasAttribute('inert'))).toEqual([true, true, false])
    expect(view.findAll('.ac-section').map((section) => section.classes().includes('open'))).toEqual([false, false, true])
    expect(panels[0].text()).toBe('Dentro')
    expect(heads(view)[1].attributes('disabled')).toBeDefined()
  })

  it('un id con comillas, espacios o barras no rompe el teclado ni el nombre de la región', async () => {
    const odd = [
      { id: 'a "uno" \\ x', title: 'Uno' },
      { id: "b 'dos'", title: 'Dos' },
    ]
    const errors: unknown[] = []
    const view = mount(NebulaAccordion, {
      props: { items: odd, modelValue: [] },
      attachTo: document.body,
      global: { config: { errorHandler: (error: unknown) => errors.push(error) } },
    })
    views.push(view)
    await heads(view)[0].trigger('keydown', { key: 'ArrowDown' })
    expect(errors).toEqual([])
    expect(document.activeElement).toBe(heads(view)[1].element)
    for (const panel of view.findAll('[role="region"]')) expect(panel.attributes('aria-labelledby')).not.toMatch(/[\s"]/)
  })

  it('en modo simple abrir una cierra la anterior y repetir la cierra', async () => {
    const view = render({ modelValue: ['c'] })
    await heads(view)[0].trigger('click')
    await heads(view)[2].trigger('click')
    expect(view.emitted('update:modelValue')).toEqual([[['a']], [[]]])
  })

  it('en modo múltiple conserva las abiertas', async () => {
    const view = render({ modelValue: ['c'], multiple: true })
    await heads(view)[0].trigger('click')
    expect(view.emitted('update:modelValue')).toEqual([[['c', 'a']]])
  })

  it.each([
    ['ArrowDown', 0, 2],
    ['ArrowDown', 2, 0],
    ['ArrowUp', 0, 2],
    ['End', 0, 2],
    ['Home', 2, 0],
  ])('%s desde %i enfoca %i saltando la deshabilitada', async (key, from, to) => {
    const view = render()
    await heads(view)[from].trigger('keydown', { key })
    expect(document.activeElement).toBe(heads(view)[to].element)
  })

  it('Enter no tiene manejador propio', async () => {
    const view = render()
    await heads(view)[0].trigger('keydown', { key: 'Enter' })
    expect(view.emitted('update:modelValue')).toBeUndefined()
  })

  it('con todas deshabilitadas no abre nada', async () => {
    const view = render({ items: items.map((item) => ({ ...item, disabled: true })) })
    await heads(view)[0].trigger('click')
    expect(view.emitted('update:modelValue')).toBeUndefined()
  })
})
