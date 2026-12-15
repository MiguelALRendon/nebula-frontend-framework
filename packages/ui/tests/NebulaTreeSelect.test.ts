import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { NebulaDialog, NebulaTreeSelect } from '../src'
import type { TreeNode } from '../src'
import { setLocale } from '../src/utils/i18n'
import { fakeSurfaces, resizeTo, restoreSurfaces } from './support-surfaces'
import { dialogLevel, escape, inDialog, levelOf, node as surface } from './support/layers'

const nodes: TreeNode[] = [
  { id: '1', label: 'Activo', children: [{ id: '11', label: 'Caja' }] },
  { id: '2', label: 'Pasivo', disabled: true },
]
const remote: TreeNode[] = [{ id: 'r', label: 'Ingresos', hasChildren: true }]

const select = (props: Record<string, unknown> = {}) => mount(NebulaTreeSelect, { props: { nodes, label: 'Cuenta', ...props }, attachTo: document.body })
type Wrapper = ReturnType<typeof select>

const trigger = (wrapper: Wrapper) => wrapper.find<HTMLButtonElement>('[role="combobox"]')
const node = (id: string) => document.body.querySelector<HTMLElement>(`[role="treeitem"][data-id="${id}"]`)
const popover = () => document.body.querySelector<HTMLElement>('.ts-pop')
const focusedId = () => (document.activeElement as HTMLElement).dataset.id
const open = async (wrapper: Wrapper) => {
  await trigger(wrapper).trigger('click')
  await flushPromises()
}
const press = async (target: Element, key: string, init: KeyboardEventInit = {}) => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }))
  await flushPromises()
}
const click = async (target: Element) => {
  ;(target as HTMLElement).click()
  await flushPromises()
}

enableAutoUnmount(afterEach)
beforeEach(() => fakeSurfaces())
afterEach(() => {
  setLocale('es')
  restoreSurfaces()
})

describe('NebulaTreeSelect adversarial', () => {
  it('deshabilitado no abre ni ofrece limpiar', async () => {
    const wrapper = select({ disabled: true, modelValue: '1' })
    await open(wrapper)
    await trigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expect(popover()).toBeNull()
    expect(wrapper.find('.ts-clear').exists()).toBe(false)
  })

  it('un nodo deshabilitado no se elige y el panel sigue abierto', async () => {
    const wrapper = select()
    await open(wrapper)
    await click(node('2')!)
    expect(popover()).not.toBeNull()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('el expansor y las teclas con modificador no eligen', async () => {
    const wrapper = select()
    await open(wrapper)
    await click(node('1')!.querySelector('.tree-toggle')!)
    await press(node('1')!, 'Enter', { ctrlKey: true })
    await press(node('1')!, 'a')
    await click(popover()!.querySelector('ul')!)
    expect(popover()).not.toBeNull()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('Escape cierra el panel sin llegar al dialogo que lo contiene y devuelve el foco', async () => {
    const outer = vi.fn()
    const wrapper = mount(
      {
        render: () => h(NebulaDialog, { modelValue: true, title: 'Alta', 'onUpdate:modelValue': outer }, () => h(NebulaTreeSelect, { nodes, label: 'Cuenta' })),
      },
      { attachTo: document.body },
    )
    const field = document.body.querySelector<HTMLButtonElement>('[role="combobox"]')!
    await click(field)
    await press(document.activeElement!, 'x')
    expect(popover()).not.toBeNull()
    await press(document.activeElement!, 'Escape')
    expect(popover()).toBeNull()
    expect(document.activeElement).toBe(field)
    expect(outer).not.toHaveBeenCalled()
    await press(field, 'Escape')
    expect(outer).toHaveBeenCalledWith(false)
    wrapper.unmount()
  })

  it('pulsar fuera cierra sin elegir', async () => {
    const wrapper = select()
    await open(wrapper)
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flushPromises()
    expect(popover()).toBeNull()
  })

  it('un valor sin nodo cargado muestra selectedLabel y sin el, el texto de ayuda', async () => {
    const wrapper = select({ modelValue: 'zz', selectedLabel: 'Bancos' })
    expect(wrapper.find('.ts-value').text()).toBe('Bancos')
    await wrapper.setProps({ selectedLabel: undefined })
    expect(wrapper.find('.ts-value').text()).toBe('Sin selección')
    await wrapper.setProps({ modelValue: undefined, placeholder: 'Elige' })
    expect(wrapper.find('.ts-value').text()).toBe('Elige')
  })

  it('una carga fallida no se memoriza y se reintenta', async () => {
    const loadChildren = vi
      .fn()
      .mockRejectedValueOnce(new Error('sin red'))
      .mockResolvedValue([{ id: 'r1', label: 'Ventas' }])
    const wrapper = select({ nodes: remote, loadChildren })
    await open(wrapper)
    await click(node('r')!.querySelector('.tree-toggle')!)
    await click(node('r')!.querySelector('.tree-toggle')!)
    expect(loadChildren).toHaveBeenCalledTimes(2)
    expect(node('r1')).not.toBeNull()
  })

  it('deshabilitar con el panel abierto lo cierra y no acepta seleccion', async () => {
    const wrapper = select()
    await open(wrapper)
    const stale = node('1')!
    await wrapper.setProps({ disabled: true })
    await click(stale)
    expect(popover()).toBeNull()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('deshabilitar en movil cierra el panel completo', async () => {
    fakeSurfaces(true)
    const wrapper = select()
    await open(wrapper)
    await wrapper.setProps({ disabled: true })
    await flushPromises()
    expect(document.body.querySelector('.panel-layer')).toBeNull()
  })

  it('reenvia load-error con el nodo y la causa', async () => {
    const cause = new Error('sin red')
    const wrapper = select({ nodes: remote, loadChildren: vi.fn().mockRejectedValue(cause) })
    await open(wrapper)
    await click(node('r')!.querySelector('.tree-toggle')!)
    expect(wrapper.emitted('load-error')).toEqual([[remote[0], cause]])
  })

  it('un rechazo atrasado no descarta la peticion nueva del mismo nodo', async () => {
    const answers: { resolve: (value: TreeNode[]) => void; reject: (reason: unknown) => void }[] = []
    const loadChildren = vi.fn(() => new Promise<TreeNode[]>((resolve, reject) => answers.push({ resolve, reject })))
    const wrapper = select({ nodes: remote, loadChildren })
    await open(wrapper)
    await click(node('r')!.querySelector('.tree-toggle')!)
    await wrapper.setProps({ nodes: [...remote] })
    await flushPromises()
    answers[0].reject(new Error('tarde'))
    await flushPromises()
    await open(wrapper)
    await open(wrapper)
    expect(loadChildren).toHaveBeenCalledTimes(2)
  })

  it('cambiar nodes descarta lo cargado, tambien una respuesta tardia', async () => {
    const answers: ((value: TreeNode[]) => void)[] = []
    const loadChildren = vi.fn(() => new Promise<TreeNode[]>((done) => answers.push(done)))
    const wrapper = select({ nodes: remote, loadChildren, modelValue: 'r1' })
    await open(wrapper)
    await click(node('r')!.querySelector('.tree-toggle')!)
    await wrapper.setProps({ nodes: [{ id: 'r', label: 'Nuevo', hasChildren: true }] })
    answers[0]([{ id: 'r1', label: 'Vieja' }])
    await flushPromises()
    expect(wrapper.find('.ts-value').text()).toBe('Sin selección')
    expect(node('r')!.textContent).toContain('Nuevo')
  })
})

describe('NebulaTreeSelect', () => {
  it('expone los roles de combobox con arbol', async () => {
    const wrapper = select({ required: true, error: 'Falta', hint: 'Una cuenta' })
    const field = trigger(wrapper)
    expect(field.attributes('aria-haspopup')).toBe('tree')
    expect(field.attributes('aria-expanded')).toBe('false')
    expect(field.attributes('aria-controls')).toBeUndefined()
    expect(field.attributes('aria-invalid')).toBe('true')
    expect(field.attributes('aria-required')).toBe('true')
    expect(field.attributes('aria-describedby')).toContain('-hint')
    await open(wrapper)
    expect(field.attributes('aria-expanded')).toBe('true')
    expect(popover()!.querySelector(`[id="${field.attributes('aria-controls')}"] [role="tree"]`)).not.toBeNull()
    await open(wrapper)
    expect(popover()).toBeNull()
  })

  it('flecha abajo abre y lleva el foco al nodo activo', async () => {
    const wrapper = select()
    await trigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    await flushPromises()
    expect(focusedId()).toBe('1')
    expect((document.activeElement as HTMLElement).hasAttribute('data-autofocus')).toBe(true)
  })

  it('elegir un nodo hijo emite su id, cierra, muestra la etiqueta y devuelve el foco', async () => {
    const wrapper = select()
    await open(wrapper)
    await press(node('1')!, 'ArrowRight')
    await press(node('11')!, 'Enter')
    expect(wrapper.emitted('update:modelValue')).toEqual([['11']])
    expect(popover()).toBeNull()
    expect(wrapper.find('.ts-value').text()).toBe('Caja')
    expect(document.activeElement).toBe(trigger(wrapper).element)
    await open(wrapper)
    expect(focusedId()).toBe('11')
    await press(node('11')!, ' ')
    expect(popover()).toBeNull()
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
  })

  it('limpiar deja el campo sin valor con el foco en el disparador', async () => {
    const wrapper = select({ modelValue: '11' })
    expect(wrapper.find('.ts-clear').attributes('aria-label')).toBe('Limpiar selección')
    await wrapper.find('.ts-clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[null]])
    expect(document.activeElement).toBe(trigger(wrapper).element)
  })

  it('reabrir no repite loadChildren y conserva la expansion y la etiqueta', async () => {
    const loadChildren = vi.fn().mockResolvedValue([{ id: 'r1', label: 'Ventas' }])
    const wrapper = select({ nodes: remote, loadChildren })
    await open(wrapper)
    await click(node('r')!.querySelector('.tree-toggle')!)
    await click(node('r1')!)
    expect(wrapper.find('.ts-value').text()).toBe('Ventas')
    await open(wrapper)
    expect(node('r1')).not.toBeNull()
    expect(focusedId()).toBe('r1')
    expect(loadChildren).toHaveBeenCalledTimes(1)
    await wrapper.setProps({ nodes: [...remote] })
    expect(wrapper.find('.ts-value').text()).toBe('Ventas')
  })

  it('repite la promesa en curso en lugar de cargar dos veces', async () => {
    const loadChildren = vi.fn(() => new Promise<TreeNode[]>(() => undefined))
    const wrapper = select({ nodes: remote, loadChildren })
    await open(wrapper)
    await click(node('r')!.querySelector('.tree-toggle')!)
    await open(wrapper)
    await open(wrapper)
    expect(loadChildren).toHaveBeenCalledTimes(1)
  })

  it('solo reubica el panel al crecer cuando abre hacia arriba', async () => {
    const wrapper = select()
    const rect = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 700, bottom: 744 } as DOMRect)
    const height = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(300)
    window.innerHeight = 768
    await open(wrapper)
    height.mockReturnValue(400)
    await resizeTo(600)
    expect(popover()!.style.top).toBe('292px')
    rect.mockRestore()
    height.mockRestore()
  })

  it('en movil abre un panel a pantalla completa y Escape lo cierra devolviendo el foco', async () => {
    fakeSurfaces(true)
    const wrapper = select()
    await open(wrapper)
    expect(popover()).toBeNull()
    expect(document.body.querySelector('.panel-layer.full [role="tree"]')).not.toBeNull()
    expect(focusedId()).toBe('1')
    await press(document.activeElement!, 'Escape')
    expect(document.body.querySelector('.panel-layer')).toBeNull()
    expect(document.activeElement).toBe(trigger(wrapper).element)
  })

  it('en movil el boton cerrar cierra sin elegir y elegir tambien cierra', async () => {
    fakeSurfaces(true)
    setLocale('en')
    const wrapper = select()
    await open(wrapper)
    const close = document.body.querySelector<HTMLElement>('.modal-panel .close')!
    expect(close.textContent!.trim()).toBe('Close')
    await click(close)
    expect(document.body.querySelector('.panel-layer')).toBeNull()
    await open(wrapper)
    await click(node('1')!)
    expect(wrapper.emitted('update:modelValue')).toEqual([['1']])
    expect(document.body.querySelector('.panel-layer')).toBeNull()
  })

  it('con un contenedor de 400 px abre una ventana', async () => {
    const wrapper = select()
    await resizeTo(400)
    await open(wrapper)
    expect(popover()).toBeNull()
    const dialog = document.body.querySelector('.dlg[role="dialog"]')!
    expect(dialog.getAttribute('aria-label')).toBe('Cuenta')
    expect(dialog.querySelector('[role="tree"]')).not.toBeNull()
    await press(document.activeElement!, 'Escape')
    expect(document.body.querySelector('.dlg')).toBeNull()
    expect(document.activeElement).toBe(trigger(wrapper).element)
  })

  it('con las transiciones reales la ventana enfoca el nodo marcado y no el boton de cierre', async () => {
    const wrapper = mount(NebulaTreeSelect, { props: { nodes, label: 'Cuenta' }, attachTo: document.body, global: { stubs: { transition: false } } })
    await resizeTo(400)
    await open(wrapper)
    await new Promise((done) => setTimeout(done, 100))
    expect(focusedId()).toBe('1')
  })

  it('al desmontar abierto retira su escucha de Escape', async () => {
    const wrapper = select()
    await open(wrapper)
    wrapper.unmount()
    const event = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true, bubbles: true })
    document.body.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })
})

describe('NebulaTreeSelect dentro de una ventana (capas)', () => {
  it('la superficie queda encima y el primer Escape la cierra solo a ella', async () => {
    const { view, open } = await inDialog(() => h(NebulaTreeSelect, { label: 'Cuenta', nodes: [{ id: '1', label: 'Uno' }] }))
    surface('.ts-field')!.click()
    await flushPromises()
    expect(levelOf(surface('.ts-pop')!)).toBeGreaterThan(dialogLevel())
    await escape()
    expect(surface('.ts-pop')).toBeNull()
    expect(open.value).toBe(true)
    await escape()
    expect(open.value).toBe(false)
    view.unmount()
  })
})
