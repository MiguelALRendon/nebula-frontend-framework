import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { NebulaDialog, NebulaEmptyState, NebulaSortableList, NebulaIcon } from '../src'
import type { SortItem } from '../src'
import { setLocale } from '../src/utils/i18n'
import { fakeSurfaces, resizeTo, restoreSurfaces } from './support-surfaces'
import { closeTop } from '../src/utils/layers'

const items: SortItem[] = [
  { id: '1', label: 'Uno' },
  { id: '2', label: 'Dos' },
  { id: '3', label: 'Tres' },
]

const sortable = (props: Record<string, unknown> = {}) => {
  const wrapper = mount(NebulaSortableList, {
    props: { modelValue: items, label: 'Pasos', 'onUpdate:modelValue': (next: SortItem[]) => wrapper.setProps({ modelValue: next }), ...props },
    attachTo: document.body,
  })
  return wrapper
}
type Wrapper = ReturnType<typeof sortable>

const order = (root: ParentNode = document.body.querySelector('.n-sortable')!) =>
  [...root.querySelector('ul')!.children].map((row) => (row as HTMLElement).dataset.id)
const row = (id: string, root: ParentNode = document.body) => root.querySelector<HTMLElement>(`.sort-row[data-id="${id}"]`)!
const handle = (id: string, root?: ParentNode) => row(id, root).querySelector<HTMLButtonElement>('.handle')!
const move = async (id: string, way: 'up' | 'down') => {
  const button = row(id).querySelector<HTMLButtonElement>(`.${way}`)!
  button.focus()
  button.click()
  await flushPromises()
}
const press = async (target: Element, key: string) => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  await flushPromises()
}
const emitted = (wrapper: Wrapper) => (wrapper.emitted('update:modelValue')?.at(-1)?.[0] as SortItem[] | undefined)?.map((item) => item.id)
const announced = () => document.body.querySelector('[aria-live="assertive"]')!.textContent!.trim()
const pointer = (type: string, init: Record<string, number> = {}) =>
  Object.assign(new Event(type, { bubbles: true, cancelable: true }), { button: 0, buttons: 1, clientX: 10, clientY: 0, ...init })
const layoutRows = () =>
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const index = [...(this.parentElement?.children ?? [])].indexOf(this)
    return { top: index * 40, bottom: index * 40 + 40, left: 0, right: 200 } as DOMRect
  })
const drag = async (id: string, clientY: number, end = 'pointerup') => {
  handle(id).dispatchEvent(pointer('pointerdown'))
  window.dispatchEvent(pointer('pointermove', { clientY }))
  await flushPromises()
  window.dispatchEvent(pointer(end, { clientY }))
  await flushPromises()
}
const overflow = async (content: number) => {
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(content)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(100)
}
const expandButton = () => document.body.querySelector<HTMLButtonElement>('.expand')
const expand = async () => {
  expandButton()!.focus()
  expandButton()!.click()
  await flushPromises()
}

enableAutoUnmount(afterEach)
beforeEach(() => fakeSurfaces())
afterEach(() => {
  setLocale('es')
  vi.restoreAllMocks()
  restoreSurfaces()
})

describe('NebulaSortableList adversarial', () => {
  it('vacia muestra el estado vacio en lugar de la lista', () => {
    const wrapper = sortable({ modelValue: [] })
    expect(wrapper.findComponent(NebulaEmptyState).exists()).toBe(true)
    expect(wrapper.find('ul').exists()).toBe(false)
  })

  it('subir el primero y bajar el ultimo no emiten y conservan el foco', async () => {
    const wrapper = sortable()
    await move('1', 'up')
    await move('3', 'down')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(row('1').querySelector('.up')!.getAttribute('aria-disabled')).toBe('true')
    expect(row('3').querySelector('.down')!.getAttribute('aria-disabled')).toBe('true')
    expect(document.activeElement).toBe(row('3').querySelector('.down'))
  })

  it('con un solo elemento tomarlo y soltarlo no emite', async () => {
    const wrapper = sortable({ modelValue: [items[0]] })
    await press(handle('1'), ' ')
    await press(handle('1'), 'ArrowDown')
    await press(handle('1'), ' ')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('reorder')).toBeUndefined()
    expect(announced()).toBe('Elemento movido a la posición 1 de 1')
  })

  it('deshabilitada no toma, no arrastra ni mueve', async () => {
    layoutRows()
    const wrapper = sortable({ disabled: true })
    expect(handle('1').disabled).toBe(true)
    await press(handle('1'), ' ')
    await drag('1', 110)
    await move('1', 'down')
    expect(row('1').hasAttribute('data-taken')).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('las flechas sin elemento tomado y otras teclas no hacen nada', async () => {
    const wrapper = sortable()
    await press(handle('1'), 'ArrowDown')
    await press(handle('1'), 'a')
    await press(handle('1'), 'Tab')
    expect(order()).toEqual(['1', '2', '3'])
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('Escape restaura la posicion original y el foco sigue en el asa', async () => {
    const wrapper = sortable()
    await press(handle('1'), ' ')
    await press(handle('1'), 'ArrowDown')
    await press(handle('1'), 'x')
    expect(order()).toEqual(['2', '1', '3'])
    await press(handle('1'), 'Escape')
    expect(order()).toEqual(['1', '2', '3'])
    expect(announced()).toBe('Movimiento cancelado, posición 1 de 3')
    expect(document.activeElement).toBe(handle('1'))
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('salir con Tab o hacia otro control cancela', async () => {
    sortable()
    await press(handle('1'), ' ')
    await press(handle('1'), 'ArrowDown')
    await press(handle('1'), 'Tab')
    expect(order()).toEqual(['1', '2', '3'])
    await press(handle('1'), ' ')
    handle('1').dispatchEvent(new FocusEvent('blur', { relatedTarget: handle('2') }))
    await flushPromises()
    expect(row('1').hasAttribute('data-taken')).toBe(false)
  })

  it('perder el foco hacia una zona no enfocable cancela lo tomado', async () => {
    const wrapper = sortable()
    await press(handle('1'), ' ')
    await press(handle('1'), 'ArrowDown')
    handle('1').dispatchEvent(new FocusEvent('blur'))
    await flushPromises()
    expect(order()).toEqual(['1', '2', '3'])
    expect(row('1').hasAttribute('data-taken')).toBe(false)
    expect(announced()).toBe('Movimiento cancelado, posición 1 de 3')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('deshabilitar con un elemento tomado cancela y retira la escucha de Escape', async () => {
    const wrapper = sortable()
    await press(handle('1'), ' ')
    await press(handle('1'), 'ArrowDown')
    await wrapper.setProps({ disabled: true })
    expect(order()).toEqual(['1', '2', '3'])
    expect(row('1').hasAttribute('data-taken')).toBe(false)
    const event = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true, bubbles: true })
    document.body.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })

  it('con ids repetidos avisa y se puede bajar el segundo sin perder ninguno', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const repeated = [
      { id: 'a', label: 'Uno' },
      { id: 'a', label: 'Dos' },
      { id: 'b', label: 'Tres' },
    ]
    const wrapper = sortable({ modelValue: repeated })
    const rows = () => [...document.body.querySelectorAll<HTMLElement>('.sort-row')]
    rows()[1].querySelector<HTMLButtonElement>('.down')!.click()
    await flushPromises()
    const labels = () => rows().map((item) => item.querySelector('.li-title')!.textContent)
    expect(labels()).toEqual(['Uno', 'Tres', 'Dos'])
    expect((wrapper.emitted('update:modelValue')![0][0] as SortItem[]).map((item) => item.label)).toEqual(['Uno', 'Tres', 'Dos'])
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('NebulaSortableList'))
  })

  it('pointercancel a mitad de arrastre descarta la previsualizacion', async () => {
    layoutRows()
    const wrapper = sortable()
    await drag('1', 110, 'pointercancel')
    expect(order()).toEqual(['1', '2', '3'])
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('un cambio externo del valor descarta lo tomado y el arrastre', async () => {
    layoutRows()
    const wrapper = sortable()
    await press(handle('1'), ' ')
    await wrapper.setProps({ modelValue: [...items].reverse() })
    expect(row('1').hasAttribute('data-taken')).toBe(false)
    handle('1').dispatchEvent(pointer('pointerdown'))
    window.dispatchEvent(pointer('pointermove', { clientY: 10 }))
    await wrapper.setProps({ modelValue: [...items] })
    window.dispatchEvent(pointer('pointerup', { clientY: 10 }))
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('al desmontar con un elemento tomado retira su escucha de Escape', async () => {
    const wrapper = sortable()
    await press(handle('1'), ' ')
    wrapper.unmount()
    const event = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true, bubbles: true })
    document.body.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })
})

describe('NebulaSortableList', () => {
  it('toma, mueve con flechas y suelta emitiendo el orden y el movimiento', async () => {
    const wrapper = sortable()
    await press(handle('1'), ' ')
    expect(announced()).toBe('Elemento tomado, posición 1 de 3')
    expect(handle('1').getAttribute('aria-pressed')).toBe('true')
    await press(handle('1'), 'ArrowDown')
    await press(handle('1'), 'ArrowDown')
    expect(document.activeElement).toBe(handle('1'))
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await press(handle('1'), 'Enter')
    expect(emitted(wrapper)).toEqual(['2', '3', '1'])
    expect(wrapper.emitted('reorder')).toEqual([[{ id: '1', from: 0, to: 2 }]])
    expect(announced()).toBe('Elemento movido a la posición 3 de 3')
  })

  it('los botones mueven una posicion y el foco sigue al elemento', async () => {
    const wrapper = sortable()
    await move('1', 'down')
    expect(emitted(wrapper)).toEqual(['2', '1', '3'])
    expect(document.activeElement).toBe(row('1').querySelector('.down'))
    await move('1', 'up')
    expect(emitted(wrapper)).toEqual(['1', '2', '3'])
    expect(document.activeElement).toBe(row('1').querySelector('.up'))
  })

  it('sin v-model en el consumidor conserva el orden nuevo', async () => {
    mount(NebulaSortableList, { props: { modelValue: items, label: 'Pasos' }, attachTo: document.body })
    await move('1', 'down')
    expect(order()).toEqual(['2', '1', '3'])
  })

  it('arrastrar la fila 1 por debajo de la 3 previsualiza y emite al soltar', async () => {
    layoutRows()
    const wrapper = sortable()
    handle('1').dispatchEvent(pointer('pointerdown'))
    window.dispatchEvent(pointer('pointermove', { clientY: 110 }))
    await flushPromises()
    expect(order()).toEqual(['2', '3', '1'])
    expect(row('1').classList.contains('dragging')).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    window.dispatchEvent(pointer('pointerup', { clientY: 110 }))
    await flushPromises()
    expect(emitted(wrapper)).toEqual(['2', '3', '1'])
    expect(wrapper.emitted('reorder')).toEqual([[{ id: '1', from: 0, to: 2 }]])
  })

  it('las etiquetas, las instrucciones y el anuncio salen en ingles', async () => {
    setLocale('en')
    const wrapper = sortable()
    expect(handle('1').getAttribute('aria-label')).toBe('Reorder Uno')
    expect(row('1').querySelector('.up')!.getAttribute('aria-label')).toBe('Move up: Uno')
    expect(row('1').querySelector('.down')!.getAttribute('aria-label')).toBe('Move down: Uno')
    const help = document.getElementById(handle('1').getAttribute('aria-describedby')!)!
    expect(help.textContent).toContain('Space picks up')
    expect(wrapper.findAllComponents(NebulaIcon)).toHaveLength(9)
    await move('1', 'down')
    expect(announced()).toBe('Item moved to position 2 of 3')
  })

  it('con contenido que cabe no ofrece ampliar, tampoco en un contenedor angosto', async () => {
    await overflow(80)
    sortable({ maxHeight: 'var(--h-row)' })
    await resizeTo(400)
    expect(expandButton()).toBeNull()
  })

  it('en escritorio ancho el desplazamiento basta', async () => {
    await overflow(300)
    sortable({ maxHeight: 'var(--h-row)' })
    await resizeTo(900)
    expect(expandButton()).toBeNull()
  })

  it('un contenedor de 400 px amplia en una ventana; el primer Escape cancela lo tomado', async () => {
    await overflow(300)
    const wrapper = sortable({ maxHeight: 'var(--h-row)' })
    await resizeTo(400)
    await expand()
    const dialog = document.body.querySelector<HTMLElement>('.dlg[role="dialog"]')!
    expect(document.body.querySelector('.n-sortable .scroll')!.hasAttribute('inert')).toBe(true)
    await press(handle('1', dialog), ' ')
    await press(handle('1', dialog), 'ArrowDown')
    await press(handle('1', dialog), 'Escape')
    expect(document.body.querySelector('.dlg')).not.toBeNull()
    expect(order(dialog)).toEqual(['1', '2', '3'])
    await press(handle('1', dialog), ' ')
    await press(handle('1', dialog), 'ArrowDown')
    await press(handle('1', dialog), ' ')
    expect(emitted(wrapper)).toEqual(['2', '1', '3'])
    expect(wrapper.emitted('reorder')).toEqual([[{ id: '1', from: 0, to: 1 }]])
    await press(handle('1', dialog), 'Escape')
    expect(document.body.querySelector('.dlg')).toBeNull()
    expect(document.activeElement).toBe(expandButton())
  })

  it('en movil amplia a pantalla completa y el boton cerrar devuelve el foco', async () => {
    fakeSurfaces(true)
    await overflow(300)
    sortable({ maxHeight: 'var(--h-row)' })
    await resizeTo(360)
    await expand()
    const panel = document.body.querySelector<HTMLElement>('.panel-layer.full .modal-panel')!
    expect(panel.getAttribute('aria-modal')).toBe('true')
    await press(handle('1', panel), ' ')
    await press(handle('1', panel), 'Escape')
    expect(document.body.querySelector('.panel-layer')).not.toBeNull()
    panel.querySelector<HTMLButtonElement>('.close')!.click()
    await flushPromises()
    expect(document.body.querySelector('.panel-layer')).toBeNull()
    expect(document.activeElement).toBe(expandButton())
  })

  it('dentro de un dialogo Escape solo cancela el arrastre', async () => {
    layoutRows()
    const outer = vi.fn()
    mount(
      {
        render: () =>
          h(NebulaDialog, { modelValue: true, title: 'Orden', 'onUpdate:modelValue': outer }, () =>
            h(NebulaSortableList, { modelValue: items, label: 'Pasos' }),
          ),
      },
      { attachTo: document.body },
    )
    handle('1').dispatchEvent(pointer('pointerdown'))
    window.dispatchEvent(pointer('pointermove', { clientY: 110 }))
    await press(document.body, 'Escape')
    expect(outer).not.toHaveBeenCalled()
  })
})

describe('NebulaSortableList como capa', () => {
  it('tomar un elemento registra una capa que Escape libera aunque el foco esté fuera', async () => {
    const wrapper = sortable()
    expect(closeTop()).toBe(false)
    await press(handle('1'), ' ')
    await press(handle('1'), 'ArrowDown')
    await press(document.body, 'Escape')
    expect(order()).toEqual(['1', '2', '3'])
    expect(document.activeElement).toBe(handle('1'))
    expect(closeTop()).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
