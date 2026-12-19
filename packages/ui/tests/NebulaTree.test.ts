import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { NebulaTree, NebulaIcon, NebulaLoader } from '../src'
import type { TreeNode } from '../src'
import { setLocale } from '../src/utils/i18n'

const nodes: TreeNode[] = [
  {
    id: '1',
    label: 'Activo',
    children: [
      { id: '11', label: 'Circulante', children: [{ id: '111', label: 'Caja' }] },
      { id: '12', label: 'Fijo', disabled: true },
    ],
  },
  { id: '2', label: 'Pasivo', children: [{ id: '21', label: 'Proveedores' }] },
  { id: '3', label: 'Capital', children: [], hasChildren: true },
]
const remote: TreeNode[] = [{ id: 'r', label: 'Ingresos', hasChildren: true }]
const kids: TreeNode[] = [{ id: 'r1', label: 'Ventas' }]

const tree = (props: Record<string, unknown> = {}) => mount(NebulaTree, { props: { nodes, label: 'Cuentas', ...props }, attachTo: document.body })
type Wrapper = ReturnType<typeof tree>
const item = (wrapper: Wrapper, id: string) => wrapper.find<HTMLElement>(`[data-id="${id}"]`)
const ids = (wrapper: Wrapper) => wrapper.findAll('[role="treeitem"]').map((row) => row.attributes('data-id'))
const toggle = (wrapper: Wrapper, id: string) => item(wrapper, id).find('.tree-toggle').trigger('click')
const tabStop = (wrapper: Wrapper) => wrapper.findAll('[tabindex="0"]').map((row) => row.attributes('data-id'))
const press = async (wrapper: Wrapper, id: string, key: string, modifiers: Record<string, boolean> = {}) => {
  item(wrapper, id).element.focus()
  await item(wrapper, id).trigger('keydown', { key, ...modifiers })
  await nextTick()
}
const focused = () => (document.activeElement as HTMLElement).dataset.id
const deferred = () => {
  let resolve!: (value: TreeNode[]) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<TreeNode[]>((ok, fail) => {
    resolve = ok
    reject = fail
  })
  return { promise, resolve, reject }
}

afterEach(() => {
  setLocale('es')
  document.body.innerHTML = ''
})

describe('NebulaTree adversarial', () => {
  it('sin nodos muestra el texto vacio en lugar del arbol', () => {
    const wrapper = tree({ nodes: [] })
    expect(wrapper.find('[role="tree"]').exists()).toBe(false)
    expect(wrapper.find('.tree-empty').text()).toBe('Sin nodos')
    setLocale('en')
    expect(tree({ nodes: [] }).find('.tree-empty').text()).toBe('No nodes')
  })

  it('un nodo deshabilitado no se selecciona', async () => {
    const wrapper = tree({ expanded: ['1'] })
    expect(item(wrapper, '12').attributes('aria-disabled')).toBe('true')
    await item(wrapper, '12').trigger('click')
    await press(wrapper, '12', 'Enter')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('emite activate con clic, Enter y Espacio solo en nodos habilitados', async () => {
    const wrapper = tree({ expanded: ['1'] })
    await item(wrapper, '2').trigger('click')
    await press(wrapper, '2', 'Enter')
    await press(wrapper, '2', ' ')
    await item(wrapper, '12').trigger('click')
    await press(wrapper, '12', 'Enter')
    await toggle(wrapper, '2')
    expect(wrapper.emitted('activate')).toEqual([[nodes[1]], [nodes[1]], [nodes[1]]])
  })

  it('con ids repetidos avisa, deja un solo tabindex 0 y el teclado avanza', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const repeated: TreeNode[] = [
      { id: 'a', label: 'Uno', children: [{ id: 'a', label: 'Hijo repetido' }] },
      { id: 'b', label: 'Dos' },
      { id: 'a', label: 'Otro' },
      { id: 'c', label: 'Tres' },
    ]
    const wrapper = tree({ nodes: repeated, expanded: ['a'] })
    expect(ids(wrapper)).toEqual(['a', 'b', 'c'])
    expect(tabStop(wrapper)).toEqual(['a'])
    await press(wrapper, 'a', 'ArrowDown')
    await press(wrapper, 'b', 'ArrowDown')
    expect(focused()).toBe('c')
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('NebulaTree'))
    warn.mockRestore()
  })

  it('un nodo sin hijos no es expandible', async () => {
    const wrapper = tree()
    expect(item(wrapper, '3').attributes('aria-expanded')).toBeUndefined()
    await toggle(wrapper, '3')
    await press(wrapper, '3', 'ArrowRight')
    expect(wrapper.emitted('update:expanded')).toBeUndefined()
    expect(ids(wrapper)).toEqual(['1', '2', '3'])
  })

  it('flecha izquierda en la raiz contraida no hace nada', async () => {
    const wrapper = tree()
    await press(wrapper, '1', 'ArrowLeft')
    expect(focused()).toBe('1')
    expect(wrapper.emitted('update:expanded')).toBeUndefined()
  })

  it('ignora teclas ajenas, con modificador o fuera de un nodo', async () => {
    const wrapper = tree()
    await press(wrapper, '1', 'x')
    await press(wrapper, '1', 'Enter', { ctrlKey: true })
    await press(wrapper, '1', 'Enter', { metaKey: true })
    await press(wrapper, '1', 'Enter', { altKey: true })
    await wrapper.find('[role="tree"]').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('un rechazo emite load-error, deja el nodo contraido y permite reintentar', async () => {
    const failure = new Error('sin red')
    const loadChildren = vi.fn().mockRejectedValueOnce(failure).mockResolvedValue(kids)
    const wrapper = tree({ nodes: remote, loadChildren })
    await toggle(wrapper, 'r')
    await flushPromises()
    expect(wrapper.emitted('load-error')).toEqual([[remote[0], failure]])
    expect(wrapper.emitted('update:expanded')).toEqual([[['r']], [[]]])
    expect(item(wrapper, 'r').attributes('aria-expanded')).toBe('false')
    expect(item(wrapper, 'r').find('.tree-error').text()).toContain('No se pudo cargar')
    expect(wrapper.find('[role="status"]').text()).toContain('No se pudo cargar')
    await toggle(wrapper, 'r')
    await flushPromises()
    expect(loadChildren).toHaveBeenCalledTimes(2)
    expect(ids(wrapper)).toEqual(['r', 'r1'])
    expect(item(wrapper, 'r').find('.tree-error').exists()).toBe(false)
  })

  it('pide una sola vez aunque se expanda dos veces con la primera en curso', async () => {
    const request = deferred()
    const loadChildren = vi.fn(() => request.promise)
    const wrapper = tree({ nodes: remote, loadChildren })
    await toggle(wrapper, 'r')
    await toggle(wrapper, 'r')
    await toggle(wrapper, 'r')
    expect(loadChildren).toHaveBeenCalledTimes(1)
    expect(item(wrapper, 'r').attributes('aria-busy')).toBe('true')
    expect(wrapper.findComponent(NebulaLoader).props('label')).toBe('Cargando')
    expect(wrapper.find('[role="status"]').text()).toBe('Cargando')
    request.resolve(kids)
    await flushPromises()
    await toggle(wrapper, 'r')
    await toggle(wrapper, 'r')
    expect(loadChildren).toHaveBeenCalledTimes(1)
    expect(item(wrapper, 'r').attributes('aria-busy')).toBeUndefined()
    expect(wrapper.find('[role="status"]').text()).toBe('')
  })

  it.each(['resolve', 'reject'] as const)('ignora la respuesta tardia (%s) despues de cambiar nodes', async (outcome) => {
    const first = deferred()
    const second = deferred()
    const loadChildren = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)
    const wrapper = tree({ nodes: remote, loadChildren })
    await toggle(wrapper, 'r')
    await wrapper.setProps({ nodes: [{ ...remote[0] }] })
    await flushPromises()
    expect(loadChildren).toHaveBeenCalledTimes(2)
    first[outcome]([{ id: 'viejo', label: 'Viejo' }])
    await flushPromises()
    expect(ids(wrapper)).toEqual(['r'])
    expect(item(wrapper, 'r').attributes('aria-busy')).toBe('true')
    expect(wrapper.emitted('load-error')).toBeUndefined()
    second.resolve(kids)
    await flushPromises()
    expect(ids(wrapper)).toEqual(['r', 'r1'])
  })

  it('una respuesta despues de desmontar no emite', async () => {
    const request = deferred()
    const wrapper = tree({ nodes: remote, loadChildren: () => request.promise })
    await toggle(wrapper, 'r')
    wrapper.unmount()
    request.reject(new Error('tarde'))
    await flushPromises()
    expect(wrapper.emitted('load-error')).toBeUndefined()
  })

  it('sin loadChildren un nodo diferido se abre vacio', async () => {
    const wrapper = tree({ nodes: remote })
    await toggle(wrapper, 'r')
    await press(wrapper, 'r', 'ArrowRight')
    expect(ids(wrapper)).toEqual(['r'])
    expect(focused()).toBe('r')
  })
})

describe('NebulaTree', () => {
  it('carga al montar y al cambiar expanded', async () => {
    const loadChildren = vi.fn().mockResolvedValue(kids)
    const wrapper = tree({ nodes: remote, expanded: ['r'], loadChildren })
    await flushPromises()
    expect(ids(wrapper)).toEqual(['r', 'r1'])
    const other = tree({ nodes: remote, expanded: [], loadChildren })
    await other.setProps({ expanded: ['r'] })
    await flushPromises()
    expect(loadChildren).toHaveBeenCalledTimes(2)
    expect(ids(other)).toEqual(['r', 'r1'])
    expect(other.emitted('update:expanded')).toBeUndefined()
  })

  it('sincroniza la expansion con la prop solo cuando cambia su contenido', async () => {
    const wrapper = tree({ expanded: ['1'] })
    await toggle(wrapper, '1')
    await wrapper.setProps({ expanded: ['1'] })
    expect(ids(wrapper)).toEqual(['1', '2', '3'])
    await wrapper.setProps({ expanded: ['2'] })
    expect(ids(wrapper)).toEqual(['1', '2', '21', '3'])
  })

  it('expone la jerarquia en una lista plana', () => {
    const wrapper = tree({ expanded: ['1', '11'] })
    expect(wrapper.find('[role="tree"]').attributes('aria-label')).toBe('Cuentas')
    expect(wrapper.find('[role="treeitem"] [role="treeitem"]').exists()).toBe(false)
    const aria = (id: string) => ['aria-level', 'aria-setsize', 'aria-posinset', 'aria-expanded'].map((name) => item(wrapper, id).attributes(name))
    expect(aria('1')).toEqual(['1', '3', '1', 'true'])
    expect(aria('111')).toEqual(['3', '1', '1', undefined])
    expect(aria('12')).toEqual(['2', '2', '2', undefined])
    expect(item(wrapper, '111').attributes('style')).toContain('--level: 2')
    expect(
      item(wrapper, '1')
        .findAllComponents(NebulaIcon)
        .map((icon) => icon.props('name')),
    ).toEqual(['right', 'folder'])
    expect(
      item(wrapper, '12')
        .findAllComponents(NebulaIcon)
        .map((icon) => icon.props('name')),
    ).toEqual(['file'])
  })

  it('el expansor abre y cierra sin seleccionar y la etiqueta selecciona', async () => {
    const wrapper = tree()
    await toggle(wrapper, '1')
    expect(wrapper.emitted('update:expanded')).toEqual([[['1']]])
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await item(wrapper, '11').find('.tree-content').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['11']])
    expect(item(wrapper, '11').attributes('aria-selected')).toBe('true')
    await toggle(wrapper, '1')
    expect(wrapper.emitted('update:expanded')!.at(-1)).toEqual([[]])
  })

  it('el slot node recibe el contexto de la fila', () => {
    const wrapper = mount(NebulaTree, {
      props: { nodes, label: 'Cuentas', modelValue: '1', expanded: ['1'] },
      slots: { node: '<template #node="{ node, level, expanded, selected }">{{ node.id }}|{{ level }}|{{ expanded }}|{{ selected }}</template>' },
    })
    expect(wrapper.find('.tree-content').text()).toBe('1|1|true|true')
  })

  it.each([
    ['1', 'ArrowDown', '11'],
    ['11', 'ArrowUp', '1'],
    ['1', 'ArrowUp', '1'],
    ['3', 'ArrowDown', '3'],
    ['3', 'Home', '1'],
    ['1', 'End', '3'],
    ['1', 'ArrowRight', '11'],
    ['12', 'ArrowLeft', '1'],
    ['11', 'ArrowLeft', '1'],
  ])('desde %s con %s enfoca %s', async (from, key, to) => {
    const wrapper = tree({ expanded: ['1'] })
    await press(wrapper, from, key)
    expect(focused()).toBe(to)
    expect(tabStop(wrapper)).toEqual([to])
  })

  it.each([
    ['ArrowRight', [], [['1']]],
    ['ArrowLeft', ['1'], [[]]],
    ['*', [], [['1'], ['1', '2']]],
  ])('%s cambia la expansion', async (key, expanded, emitted) => {
    const wrapper = tree({ expanded })
    await press(wrapper, '1', key)
    expect(wrapper.emitted('update:expanded')).toEqual(emitted.map((value) => [value]))
  })

  it.each(['Enter', ' '])('selecciona con la tecla "%s"', async (key) => {
    const wrapper = tree()
    await press(wrapper, '2', key)
    expect(wrapper.emitted('update:modelValue')).toEqual([['2']])
  })

  it('el foco itinerante parte del seleccionado y sube al ancestro visible', async () => {
    expect(tabStop(tree())).toEqual(['1'])
    expect(tabStop(tree({ modelValue: '2' }))).toEqual(['2'])
    expect(tabStop(tree({ modelValue: '111' }))).toEqual(['1'])
    expect(tabStop(tree({ modelValue: 'ninguno' }))).toEqual(['1'])
  })

  it('si la fila enfocada desaparece el foco pasa al ancestro', async () => {
    const wrapper = tree({ expanded: ['1', '11'] })
    item(wrapper, '111').element.focus()
    await wrapper.setProps({ expanded: ['1'] })
    await flushPromises()
    expect(focused()).toBe('11')
  })

  it('no roba el foco que esta fuera del arbol', async () => {
    const outside = document.body.appendChild(document.createElement('button'))
    const wrapper = tree({ expanded: ['1'] })
    outside.focus()
    await wrapper.setProps({ expanded: [] })
    await flushPromises()
    expect(document.activeElement).toBe(outside)
  })

  it('traduce la carga y el error', async () => {
    setLocale('en')
    const request = deferred()
    const wrapper = tree({ nodes: remote, loadChildren: () => request.promise })
    await toggle(wrapper, 'r')
    expect(wrapper.findComponent(NebulaLoader).props('label')).toBe('Loading')
    request.reject(new Error('offline'))
    await flushPromises()
    expect(wrapper.find('.tree-error').text()).toContain('Could not load')
  })
})
