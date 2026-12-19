import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { NebulaList, NebulaListItem, NebulaIcon, NebulaSkeleton } from '../src'
import type { ListItemData } from '../src'
import { setLocale } from '../src/utils/i18n'

const items: ListItemData[] = [
  { id: 'a', title: 'Norte', meta: 1 },
  { id: 'b', title: 'Sur' },
  { id: 'c', title: 'Centro', disabled: true },
]

const list = (props: Record<string, unknown> = {}) =>
  mount(NebulaList, {
    props: { items, label: 'Clientes', ...props },
    slots: { actions: '<button class="edit">Editar</button>', avatar: '<i class="av">A</i>' },
    attachTo: document.body,
  })
type Wrapper = ReturnType<typeof list>
const rows = (wrapper: Wrapper) => wrapper.findAll<HTMLElement>('li')
const emitted = (wrapper: Wrapper) => wrapper.emitted<[string[]]>('update:modelValue')?.map(([ids]) => ids)
const tabbable = (wrapper: Wrapper) => rows(wrapper).map((row) => row.attributes('tabindex'))

afterEach(() => {
  setLocale('es')
  document.body.innerHTML = ''
})

describe('NebulaList', () => {
  it('vacia muestra el texto del diccionario fuera de la lista', () => {
    const wrapper = list({ items: [] })
    expect(wrapper.find('[role="list"], [role="listbox"]').exists()).toBe(false)
    expect(wrapper.text()).toBe('Sin elementos')
    setLocale('en')
    expect(list({ items: [] }).text()).toBe('No items')
  })

  it('cargando muestra esqueletos anunciados y no la lista', () => {
    const wrapper = list({ loading: true })
    expect(wrapper.find('[role="status"]').attributes('aria-busy')).toBe('true')
    expect(wrapper.find('.sr-only').text()).toBe('Cargando lista')
    expect(wrapper.findAllComponents(NebulaSkeleton).length).toBeGreaterThan(0)
    expect(wrapper.find('ul').exists()).toBe(false)
  })

  it('sin seleccion es una lista con acciones y no reacciona a clic ni teclado', async () => {
    const wrapper = list()
    expect(wrapper.find('ul').attributes('role')).toBe('list')
    expect(wrapper.find('ul').attributes('aria-label')).toBe('Clientes')
    expect(wrapper.findAll('button.edit')).toHaveLength(3)
    expect(wrapper.findAll('.av')).toHaveLength(3)
    expect(tabbable(wrapper)).toEqual([undefined, undefined, undefined])
    await rows(wrapper)[0].trigger('click')
    await rows(wrapper)[0].trigger('dblclick')
    await rows(wrapper)[0].trigger('keydown', { key: ' ' })
    expect(emitted(wrapper)).toBeUndefined()
    expect(wrapper.emitted('activate')).toBeUndefined()
  })

  it('seleccionable no pinta acciones dentro de las opciones', () => {
    const wrapper = list({ selectable: 'single' })
    expect(wrapper.find('button').exists()).toBe(false)
    expect(wrapper.find('ul').attributes('aria-multiselectable')).toBeUndefined()
  })

  it('una fila deshabilitada no se selecciona ni se activa', async () => {
    const wrapper = list({ selectable: 'multiple' })
    const row = rows(wrapper)[2]
    expect(row.attributes('aria-disabled')).toBe('true')
    await row.trigger('click')
    await row.trigger('dblclick')
    await row.trigger('keydown', { key: ' ' })
    await row.trigger('keydown', { key: 'Enter' })
    expect(emitted(wrapper)).toBeUndefined()
    expect(wrapper.emitted('activate')).toBeUndefined()
  })

  it('un sub-estado desconocido no lanza ni pinta estado', () => {
    const wrapper = list({ items: [{ id: 'a', title: 'Norte', status: 'no-existe' }] })
    expect(wrapper.find('.li-status').exists()).toBe(false)
  })

  it('un sub-estado del catalogo pinta icono, texto y tono', () => {
    const wrapper = list({ items: [{ id: 'a', title: 'Norte', status: 'pagado' }] })
    const status = wrapper.find('.li-status .badge')
    expect(status.text()).toBe('Pagado')
    expect(status.classes()).toContain('t-success')
    expect(status.findComponent(NebulaIcon).props('name')).toBe('badge-check')
  })

  it('en seleccion unica reemplaza', async () => {
    const wrapper = list({ selectable: 'single' })
    await rows(wrapper)[1].trigger('click')
    await rows(wrapper)[0].trigger('click')
    await rows(wrapper)[0].trigger('click')
    expect(emitted(wrapper)).toEqual([['b'], ['a'], ['a']])
  })

  it('en seleccion multiple acumula y quita', async () => {
    const wrapper = list({ selectable: 'multiple' })
    await rows(wrapper)[0].trigger('click')
    await rows(wrapper)[1].trigger('click')
    await rows(wrapper)[0].trigger('click')
    expect(emitted(wrapper)).toEqual([['a'], ['a', 'b'], ['b']])
    expect(rows(wrapper).map((row) => row.attributes('aria-selected'))).toEqual(['false', 'true', 'false'])
    expect(wrapper.find('ul').attributes('aria-multiselectable')).toBe('true')
    expect(wrapper.findAllComponents(NebulaListItem)[1].props('selected')).toBe(true)
  })

  it('el foco itinerante parte del seleccionado y sigue al foco', async () => {
    const wrapper = list({ selectable: 'single', modelValue: ['b'] })
    expect(tabbable(wrapper)).toEqual(['-1', '0', '-1'])
    await rows(wrapper)[0].trigger('focus')
    expect(tabbable(wrapper)).toEqual(['0', '-1', '-1'])
    await wrapper.setProps({ items: items.slice(1) })
    expect(tabbable(wrapper)).toEqual(['0', '-1'])
  })

  it.each([
    [0, 'ArrowDown', 1],
    [1, 'ArrowUp', 0],
    [0, 'ArrowUp', 0],
    [2, 'ArrowDown', 2],
    [2, 'Home', 0],
    [0, 'End', 2],
  ])('desde la fila %s con %s enfoca la %s', async (from, key, to) => {
    const wrapper = list({ selectable: 'single' })
    rows(wrapper)[from].element.focus()
    await rows(wrapper)[from].trigger('keydown', { key })
    expect(document.activeElement).toBe(rows(wrapper)[to].element)
  })

  it('ignora teclas ajenas y con modificador', async () => {
    const wrapper = list({ selectable: 'single' })
    await rows(wrapper)[0].trigger('keydown', { key: 'x' })
    await rows(wrapper)[0].trigger('keydown', { key: ' ', ctrlKey: true })
    await rows(wrapper)[0].trigger('keydown', { key: ' ', metaKey: true })
    await rows(wrapper)[0].trigger('keydown', { key: ' ', altKey: true })
    expect(emitted(wrapper)).toBeUndefined()
  })

  it('Espacio selecciona, Enter y doble clic activan', async () => {
    const wrapper = list({ selectable: 'single' })
    await rows(wrapper)[1].trigger('keydown', { key: ' ' })
    await rows(wrapper)[1].trigger('keydown', { key: 'Enter' })
    await rows(wrapper)[0].trigger('dblclick')
    expect(emitted(wrapper)).toEqual([['b']])
    expect(wrapper.emitted('activate')).toEqual([['b'], ['a']])
  })
})

describe('NebulaList API para componentes compuestos', () => {
  const items = [
    { id: 'a', title: 'Ana' },
    { id: 'b', title: 'Beto' },
  ]

  it('entrega sus filas, enfoca la del tabulador y resalta la que se arrastra', async () => {
    const wrapper = mount(NebulaList, { props: { items, label: 'Personas', selectable: 'single', modelValue: ['b'] }, attachTo: document.body })
    const api = wrapper.vm as unknown as { rows: () => HTMLElement[]; focus: () => void }
    expect(api.rows().map((row) => row.dataset.id)).toEqual(['a', 'b'])
    api.focus()
    expect((document.activeElement as HTMLElement).dataset.id).toBe('b')
    await wrapper.setProps({ dragging: 'a' })
    expect(api.rows()[0].classList.contains('dragging')).toBe(true)
    wrapper.unmount()
  })
})
