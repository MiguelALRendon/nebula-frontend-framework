import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaFlowEditor from '../src/components/NebulaFlowEditor.vue'
import * as lazy from '../src/utils/lazy/flow'
import { setLocale } from '../src/utils/i18n'
import type { FlowLibrary, FlowModel } from '../src/utils/flowTypes'
import { FakeVueFlow, fakeFlowLibrary, fakeInstance } from './support/fakeFlow'

enableAutoUnmount(afterEach)

const model = (): FlowModel => ({
  nodes: [
    { id: 'a', label: 'Inicio', position: { x: 0, y: 0 } },
    { id: 'b', label: 'Revisión', position: { x: 100, y: 50 } },
    { id: 'c', label: 'Fin', position: { x: 200, y: 100 } },
  ],
  edges: [{ id: 'e1', source: 'a', target: 'b' }],
})

async function show(props: Record<string, unknown> = {}) {
  const view = mount(NebulaFlowEditor, { props: { modelValue: model(), label: 'Aprobación', ...props }, attachTo: document.body })
  await flushPromises()
  return view
}
const nodes = (view: VueWrapper) => view.findAll('.vue-flow__node')
const node = (view: VueWrapper, id: string) => view.get(`.vue-flow__node[data-id="${id}"]`)
const last = (view: VueWrapper): FlowModel => view.emitted('update:modelValue')!.at(-1)![0] as FlowModel
const errors = (view: VueWrapper) => (view.emitted('error') ?? []).map((entry) => entry[0])
const live = (view: VueWrapper) => view.get('[aria-live="polite"]').text()
const flow = (view: VueWrapper) => view.getComponent(FakeVueFlow)
const button = (view: VueWrapper, name: string) => {
  const found = view.findAll('button').find((item) => item.text() === name || item.attributes('aria-label') === name)
  if (!found) throw new Error(`sin botón ${name}`)
  return found
}

beforeEach(() => {
  for (const name of ['fitView', 'zoomIn', 'zoomOut'] as const) vi.spyOn(fakeInstance, name)
  vi.spyOn(lazy.flowLoader, 'load').mockResolvedValue(fakeFlowLibrary as unknown as FlowLibrary)
  setLocale('es')
})
afterEach(() => {
  vi.restoreAllMocks()
})

describe('carga', () => {
  it('muestra el esqueleto y no pinta el lienzo hasta que carga', async () => {
    let release: (value: FlowLibrary) => void = () => undefined
    vi.spyOn(lazy.flowLoader, 'load').mockReturnValue(new Promise((resolve) => (release = resolve)))
    const view = mount(NebulaFlowEditor, { props: { modelValue: model() } })
    expect(view.attributes('data-state')).toBe('loading')
    expect(view.get('[role="status"]').attributes('aria-label')).toBe('Cargando editor de flujos')
    expect(view.find('.canvas').exists()).toBe(false)
    expect(button(view, 'Añadir nodo').attributes('disabled')).toBeDefined()
    release(fakeFlowLibrary as unknown as FlowLibrary)
    await flushPromises()
    expect(view.attributes('data-state')).toBe('ready')
    expect(nodes(view)).toHaveLength(3)
  })

  it('un fallo de carga muestra la alerta y emite load-failed', async () => {
    vi.spyOn(lazy.flowLoader, 'load').mockRejectedValue(new Error('sin red'))
    const view = await show()
    expect(view.get('[role="alert"]').text()).toBe('No se pudo cargar el editor de flujos')
    expect(errors(view)).toEqual(['load-failed'])
    expect(view.find('.canvas').exists()).toBe(false)
  })

  it('desmontar antes de cargar no emite ni falla', async () => {
    let release: (value: FlowLibrary) => void = () => undefined
    let fail: (reason: Error) => void = () => undefined
    vi.spyOn(lazy.flowLoader, 'load').mockReturnValueOnce(new Promise((resolve) => (release = resolve)))
    mount(NebulaFlowEditor, { props: { modelValue: model() } }).unmount()
    release(fakeFlowLibrary as unknown as FlowLibrary)
    vi.spyOn(lazy.flowLoader, 'load').mockReturnValueOnce(new Promise((_resolve, reject) => (fail = reject)))
    const view = mount(NebulaFlowEditor, { props: { modelValue: model() } })
    view.unmount()
    fail(new Error('x'))
    await flushPromises()
    expect(errors(view)).toEqual([])
  })

  it('el lienzo declara rol, nombre y recuento, y los nodos nombre con conexiones', async () => {
    const view = await show()
    const canvas = view.get('.canvas')
    expect(canvas.attributes('role')).toBe('application')
    expect(canvas.attributes('aria-label')).toBe('Aprobación. Lienzo del flujo, 3 nodos y 1 conexiones')
    expect(node(view, 'a').attributes('aria-label')).toBe('Inicio, 1 conexiones')
    expect(node(view, 'c').attributes('aria-label')).toBe('Fin, 0 conexiones')
    expect(flow(view).props('edges')[0]).toMatchObject({ ariaLabel: 'Inicio a Revisión', focusable: false })
    expect(flow(view).props('nodes')[0]).toMatchObject({ domAttributes: { 'aria-roledescription': 'nodo' } })
  })

  it('un flujo sin nodos lo dice', async () => {
    const view = await show({ modelValue: { nodes: [], edges: [] } })
    expect(view.get('.empty').text()).toBe('El flujo no tiene nodos')
  })

  it('pasa a la biblioteca copias y desactiva su teclado propio', async () => {
    const input = model()
    const view = await show({ modelValue: input })
    const props = flow(view).vm.$attrs as Record<string, unknown>
    expect(props['disable-keyboard-a11y']).toBe(true)
    for (const key of ['delete', 'selection', 'multi-selection', 'pan-activation', 'zoom-activation']) expect(props[`${key}-key-code`]).toBeNull()
    expect(flow(view).props('nodes')[0]).not.toBe(input.nodes[0])
  })
})

describe('validación del modelo de entrada', () => {
  it('omite ids repetidos y aristas inválidas, avisa y no muta la prop', async () => {
    const input = {
      nodes: [...model().nodes, { id: 'a', label: 'otra', position: { x: 0, y: 0 } }],
      edges: [...model().edges, { id: 'x', source: 'a', target: 'a' }, { id: 'y', source: 'a', target: 'nada' }, { id: 'z', source: 'a', target: 'b' }],
    }
    const snapshot = structuredClone(input)
    const view = await show({ modelValue: input })
    expect(nodes(view)).toHaveLength(3)
    expect(view.findAll('.vue-flow__edge')).toHaveLength(1)
    expect(errors(view)).toEqual(['duplicate-node', 'invalid-edge', 'invalid-edge', 'invalid-edge'])
    expect(input).toEqual(snapshot)
  })

  it.each([null, undefined, 'x', 5, { nodes: 3 }])('tolera la entrada hostil %j', async (value) => {
    const view = await show({ modelValue: value })
    expect(nodes(view)).toHaveLength(0)
  })

  it('las etiquetas con marcado se pintan como texto', async () => {
    const hostile: FlowModel = { nodes: [{ id: 'h', label: '<img src=x onerror="window.__pwn=1">', position: { x: 0, y: 0 } }], edges: [] }
    const view = await show({ modelValue: hostile })
    expect(view.find('img').exists()).toBe(false)
    expect(node(view, 'h').text()).toBe('<img src=x onerror="window.__pwn=1">')
  })

  it('un nodo sin etiqueta se nombra con su id', async () => {
    const view = await show({ modelValue: { nodes: [{ id: 'solo', label: '', position: { x: 0, y: 0 } }], edges: [] } })
    expect(node(view, 'solo').attributes('aria-label')).toBe('solo, 0 conexiones')
  })
})

describe('controles', () => {
  it('añadir nodo emite un nodo más con id único, lo selecciona y lo anuncia', async () => {
    const view = await show()
    await flow(view).get('.ready').trigger('click')
    await button(view, 'Añadir nodo').trigger('click')
    await flushPromises()
    expect(fakeInstance.fitView).toHaveBeenCalledWith({ duration: 150, padding: 0.2 })
    const next = last(view)
    expect(next.nodes).toHaveLength(4)
    expect(next.nodes[3]).toEqual({ id: 'node-4', label: 'Nodo 4', position: { x: 520, y: 40 } })
    expect(next.edges).toEqual(model().edges)
    expect(live(view)).toBe('Nodo añadido: Nodo 4')
    await view.setProps({ modelValue: next })
    await button(view, 'Añadir nodo').trigger('click')
    expect(last(view).nodes[4].id).toBe('node-5')
  })

  it('zoom, alejar y ajustar vista usan la instancia, con duración cero si hay movimiento reducido', async () => {
    const view = await show()
    await flow(view).get('.ready').trigger('click')
    await button(view, 'Acercar').trigger('click')
    await button(view, 'Alejar').trigger('click')
    await button(view, 'Ajustar vista').trigger('click')
    expect(fakeInstance.zoomIn).toHaveBeenCalledWith({ duration: 150 })
    expect(fakeInstance.zoomOut).toHaveBeenCalledWith({ duration: 150 })
    expect(fakeInstance.fitView).toHaveBeenCalledWith({ duration: 150, padding: 0.2 })
    document.documentElement.dataset.motion = 'reduce'
    const { theme } = await import('../src/stores/theme')
    theme.motion = 'reduce'
    await button(view, 'Acercar').trigger('click')
    expect(fakeInstance.zoomIn).toHaveBeenLastCalledWith({ duration: 0 })
    theme.motion = 'system'
    delete document.documentElement.dataset.motion
  })

  it('los controles de zoom sin instancia no fallan', async () => {
    const view = await show()
    await button(view, 'Acercar').trigger('click')
    expect(fakeInstance.zoomIn).not.toHaveBeenCalled()
  })

  it('solo lectura oculta edición y panel, no emite y deja zoom y vista', async () => {
    const view = await show({ readonly: true })
    expect(view.findAll('.toolbar button').map((item) => item.attributes('aria-label') ?? item.text())).toEqual(['Acercar', 'Alejar', 'Ajustar vista'])
    expect(flow(view).props('nodesDraggable')).toBe(false)
    expect(flow(view).props('nodesConnectable')).toBe(false)
    await node(view, 'a').trigger('click')
    expect(view.emitted('node-select')).toEqual([['a']])
    expect(view.find('.panel').exists()).toBe(false)
    for (const key of ['ArrowRight', 'Delete', 'c']) await node(view, 'a').trigger('keydown', { key })
    flow(view).vm.$emit('node-drag-stop', { node: { id: 'a', position: { x: 90, y: 90 } } })
    flow(view).vm.$emit('connect', { source: 'a', target: 'c' })
    expect(view.emitted('update:modelValue')).toBeUndefined()
  })
})

describe('teclado', () => {
  it('las flechas mueven 10 px, con Mayús 50, y lo anuncian sin mutar la prop', async () => {
    const input = model()
    const view = await show({ modelValue: input })
    await node(view, 'b').trigger('keydown', { key: 'ArrowRight' })
    expect(last(view).nodes[1].position).toEqual({ x: 110, y: 50 })
    await node(view, 'b').trigger('keydown', { key: 'ArrowLeft', shiftKey: true })
    expect(last(view).nodes[1].position).toEqual({ x: 50, y: 50 })
    await node(view, 'b').trigger('keydown', { key: 'ArrowDown' })
    expect(last(view).nodes[1].position).toEqual({ x: 100, y: 60 })
    await node(view, 'b').trigger('keydown', { key: 'ArrowUp' })
    expect(last(view).nodes[1].position).toEqual({ x: 100, y: 40 })
    expect(live(view)).toBe('Revisión movido a 100, 40')
    expect(input.nodes[1].position).toEqual({ x: 100, y: 50 })
  })

  it('las teclas con modificador del sistema o fuera de un nodo se ignoran', async () => {
    const view = await show()
    await node(view, 'b').trigger('keydown', { key: 'ArrowRight', ctrlKey: true })
    await node(view, 'b').trigger('keydown', { key: 'ArrowRight', metaKey: true })
    await node(view, 'b').trigger('keydown', { key: 'ArrowRight', altKey: true })
    await node(view, 'b').trigger('keydown', { key: 'x' })
    await view.get('.canvas').trigger('keydown', { key: 'Delete' })
    expect(view.emitted('update:modelValue')).toBeUndefined()
  })

  it('Supr y Retroceso borran el nodo y sus aristas, y devuelven el foco al lienzo', async () => {
    const view = await show()
    await node(view, 'a').trigger('keydown', { key: 'Delete' })
    expect(last(view)).toEqual({ nodes: [model().nodes[1], model().nodes[2]], edges: [] })
    expect(live(view)).toBe('Nodo eliminado: Inicio')
    await node(view, 'c').trigger('keydown', { key: 'Backspace' })
    expect(last(view).nodes.map((item) => item.id)).toEqual(['a', 'b'])
    await flushPromises()
    expect(document.activeElement).toBe(view.get('.canvas').element)
  })

  it('Enter y Espacio seleccionan y emiten node-select', async () => {
    const view = await show()
    await node(view, 'b').trigger('keydown', { key: 'Enter' })
    expect(view.emitted('node-select')).toEqual([['b']])
    expect(live(view)).toBe('Revisión seleccionado')
    await node(view, 'c').trigger('keydown', { key: ' ' })
    expect(view.emitted('node-select')).toEqual([['b'], ['c']])
    expect(node(view, 'c').classes()).toContain('is-selected')
  })

  it('C marca el origen y C sobre otro nodo conecta; sobre el mismo cancela; Escape cancela', async () => {
    const view = await show()
    await node(view, 'b').trigger('keydown', { key: 'c' })
    expect(live(view)).toBe('Elige el nodo de destino para Revisión')
    expect(node(view, 'b').classes()).toContain('is-source')
    await node(view, 'c').trigger('keydown', { key: 'C' })
    expect(last(view).edges.at(-1)).toEqual({ id: 'b->c', source: 'b', target: 'c' })
    expect(live(view)).toBe('Revisión conectado con Fin')
    await node(view, 'b').trigger('keydown', { key: 'c' })
    await node(view, 'b').trigger('keydown', { key: 'c' })
    expect(live(view)).toBe('Conexión cancelada')
    await node(view, 'b').trigger('keydown', { key: 'c' })
    await view.get('.canvas').trigger('keydown', { key: 'Escape' })
    expect(live(view)).toBe('Conexión cancelada')
    expect(node(view, 'b').classes()).not.toContain('is-source')
    await view.get('.canvas').trigger('keydown', { key: 'Escape' })
    expect(view.emitted('update:modelValue')).toHaveLength(1)
  })

  it('conectar con teclado rechaza duplicados', async () => {
    const view = await show()
    await node(view, 'a').trigger('keydown', { key: 'c' })
    await node(view, 'b').trigger('keydown', { key: 'c' })
    expect(errors(view)).toEqual(['invalid-edge'])
    expect(live(view)).toBe('Esa conexión ya existe')
    expect(view.emitted('update:modelValue')).toBeUndefined()
  })
})

describe('conexión y arrastre con el ratón', () => {
  it('conectar emite una arista nueva', async () => {
    const view = await show()
    flow(view).vm.$emit('connect', { source: 'b', target: 'c' })
    expect(last(view).edges).toEqual([...model().edges, { id: 'b->c', source: 'b', target: 'c' }])
  })

  it.each([
    [{ source: 'a', target: 'a' }, 'Un nodo no puede conectarse consigo mismo'],
    [{ source: 'a', target: 'zz' }, 'El nodo no existe'],
    [{ source: 'a', target: 'b' }, 'Esa conexión ya existe'],
  ])('rechaza %j sin emitir', async (connection, message) => {
    const view = await show()
    flow(view).vm.$emit('connect', connection)
    await flushPromises()
    expect(view.emitted('update:modelValue')).toBeUndefined()
    expect(errors(view)).toEqual(['invalid-edge'])
    expect(live(view)).toBe(message)
  })

  it('soltar un nodo emite su nueva posición, redondeada, y soltarlo sin mover no emite', async () => {
    const view = await show()
    flow(view).vm.$emit('node-drag-stop', { node: { id: 'b', position: { x: 100.4, y: 50.2 } } })
    expect(view.emitted('update:modelValue')).toBeUndefined()
    flow(view).vm.$emit('node-drag-stop', { node: { id: 'b', position: { x: 140.6, y: 70 } } })
    expect(last(view).nodes[1].position).toEqual({ x: 141, y: 70 })
    flow(view).vm.$emit('node-drag-stop', { node: { id: 'fantasma', position: { x: 1, y: 1 } } })
    expect(view.emitted('update:modelValue')).toHaveLength(1)
  })

  it('un clic en un nodo desconocido se ignora', async () => {
    const view = await show()
    flow(view).vm.$emit('node-click', { node: { id: 'fantasma' } })
    expect(view.emitted('node-select')).toBeUndefined()
  })
})

describe('alternativa sin arrastrar (panel)', () => {
  async function select(view: VueWrapper, id: string) {
    await node(view, id).trigger('click')
    await flushPromises()
  }

  it('el panel aparece al elegir un nodo y mueve en las cuatro direcciones con clics', async () => {
    const view = await show()
    expect(view.find('.panel').exists()).toBe(false)
    await select(view, 'b')
    expect(view.get('.panel').attributes('aria-label')).toBe('Editar Revisión')
    await button(view, 'Mover a la derecha').trigger('click')
    expect(last(view).nodes[1].position).toEqual({ x: 110, y: 50 })
    await button(view, 'Mover a la izquierda').trigger('click')
    expect(last(view).nodes[1].position).toEqual({ x: 90, y: 50 })
    await button(view, 'Mover arriba').trigger('click')
    expect(last(view).nodes[1].position).toEqual({ x: 100, y: 40 })
    await button(view, 'Mover abajo').trigger('click')
    expect(last(view).nodes[1].position).toEqual({ x: 100, y: 60 })
  })

  it('Conectar y un clic en el destino crea la conexión; volver a pulsar cancela', async () => {
    const view = await show()
    await select(view, 'b')
    await button(view, 'Conectar').trigger('click')
    expect(view.get('.panel [role="status"]').text()).toBe('Elige el nodo de destino para Revisión')
    expect(button(view, 'Cancelar conexión').attributes('aria-pressed')).toBe('true')
    await node(view, 'c').trigger('click')
    expect(last(view).edges.at(-1)).toEqual({ id: 'b->c', source: 'b', target: 'c' })
    await button(view, 'Conectar').trigger('click')
    await button(view, 'Cancelar conexión').trigger('click')
    expect(live(view)).toBe('Conexión cancelada')
  })

  it('con la conexión activa, un clic en el mismo nodo lo selecciona sin conectarlo', async () => {
    const view = await show()
    await select(view, 'b')
    await button(view, 'Conectar').trigger('click')
    await node(view, 'b').trigger('click')
    expect(view.emitted('update:modelValue')).toBeUndefined()
  })

  it('eliminar nodo borra en cascada y limpia la selección', async () => {
    const view = await show()
    await select(view, 'a')
    await button(view, 'Eliminar nodo').trigger('click')
    expect(last(view)).toEqual({ nodes: [model().nodes[1], model().nodes[2]], edges: [] })
    expect(view.find('.panel').exists()).toBe(false)
  })

  it('lista las conexiones del nodo y permite quitarlas', async () => {
    const view = await show()
    await select(view, 'c')
    expect(view.get('.panel').text()).toContain('Sin conexiones')
    await select(view, 'a')
    expect(view.get('.deps').attributes('aria-label')).toBe('Conexiones')
    expect(view.get('.dep-name').text()).toBe('Inicio a Revisión')
    await button(view, 'Quitar conexión de Inicio a Revisión').trigger('click')
    expect(last(view).edges).toEqual([])
    expect(live(view)).toBe('Inicio desconectado de Revisión')
  })

  it('quitar una conexión que ya no existe no emite', async () => {
    const view = await show()
    await select(view, 'a')
    const remove = button(view, 'Quitar conexión de Inicio a Revisión')
    await view.setProps({ modelValue: { nodes: model().nodes, edges: [] } })
    await remove.trigger('click')
    expect(view.emitted('update:modelValue')).toBeUndefined()
  })

  it('si el padre elimina el nodo elegido o el de origen, se limpia el estado', async () => {
    const view = await show()
    await select(view, 'b')
    await button(view, 'Conectar').trigger('click')
    await view.setProps({ modelValue: { nodes: [model().nodes[0]], edges: [] } })
    expect(view.find('.panel').exists()).toBe(false)
    expect(node(view, 'a').classes()).not.toContain('is-source')
  })

  it('el panel con etiqueta vacía usa el id y los textos cambian con el idioma', async () => {
    setLocale('en')
    const view = await show({ label: '', modelValue: { nodes: [{ id: 'x', label: '', position: { x: 1, y: 2 } }], edges: [] } })
    await select(view, 'x')
    expect(view.get('.panel').attributes('aria-label')).toBe('Edit x')
    expect(view.get('.summary').text()).toBe('x1, 2')
    expect(button(view, 'Move left')).toBeTruthy()
    expect(view.get('.canvas').attributes('aria-label')).toBe('Flow editor. Flow canvas, 1 nodes and 0 connections')
  })
})
