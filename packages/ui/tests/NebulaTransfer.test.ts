import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { NebulaDialog, NebulaTransfer, NebulaIcon } from '../src'
import type { TransferItem } from '../src'
import { setLocale } from '../src/utils/i18n'
import { fakeSurfaces, restoreSurfaces } from './support-surfaces'

const items: TransferItem[] = [
  { id: 'a', label: 'Ana' },
  { id: 'b', label: 'Beto' },
  { id: 'c', label: 'Caro' },
  { id: 'd', label: 'Dani', disabled: true },
  { id: 'e', label: 'Eva' },
]

const transfer = (props: Record<string, unknown> = {}) => {
  const wrapper = mount(NebulaTransfer, {
    props: { items, modelValue: [] as string[], 'onUpdate:modelValue': (ids: string[]) => wrapper.setProps({ modelValue: ids }), ...props },
    attachTo: document.body,
  })
  return wrapper
}
type Wrapper = ReturnType<typeof transfer>
type Side = 'available' | 'assigned'

const options = (wrapper: Wrapper, side: Side) => wrapper.findAll(`.side.${side} [role="option"]`)
const ids = (wrapper: Wrapper, side: Side) => options(wrapper, side).map((option) => option.attributes('data-id'))
const option = (wrapper: Wrapper, id: string) => wrapper.find<HTMLElement>(`[role="option"][data-id="${id}"]`)
const button = (wrapper: Wrapper, name: string) => wrapper.find<HTMLButtonElement>(`button.${name}`)
const press = async (wrapper: Wrapper, name: string) => {
  button(wrapper, name).element.focus()
  await button(wrapper, name).trigger('click')
  await flushPromises()
}
const emitted = (wrapper: Wrapper) => wrapper.emitted('update:modelValue')?.at(-1)?.[0]
const live = (wrapper: Wrapper) => wrapper.find('[aria-live="polite"]').text()
const focused = () => (document.activeElement as HTMLElement).dataset.id

const pointer = (type: string, init: Record<string, number> = {}) =>
  Object.assign(new Event(type, { bubbles: true, cancelable: true }), { button: 0, buttons: 1, clientX: 10, clientY: 0, ...init })
const layoutRows = () =>
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const index = [...(this.parentElement?.children ?? [])].indexOf(this)
    return { top: index * 40, bottom: index * 40 + 40, left: 0, right: 200 } as DOMRect
  })
const grip = (wrapper: Wrapper, id: string) => option(wrapper, id).find('.grip').element

enableAutoUnmount(afterEach)
beforeEach(() => fakeSurfaces())
afterEach(() => {
  setLocale('es')
  vi.restoreAllMocks()
  restoreSurfaces()
})

describe('NebulaTransfer adversarial', () => {
  it('sin seleccion ni elementos asignados los botones que no mueven nada estan deshabilitados', () => {
    const wrapper = transfer()
    expect(button(wrapper, 'move-right').element.disabled).toBe(true)
    expect(button(wrapper, 'move-left').element.disabled).toBe(true)
    expect(button(wrapper, 'move-all-left').element.disabled).toBe(true)
    expect(button(wrapper, 'move-all-right').element.disabled).toBe(false)
    expect(button(wrapper, 'up').element.disabled).toBe(true)
    expect(button(wrapper, 'down').element.disabled).toBe(true)
    expect(wrapper.find('.side.assigned .list-empty').exists()).toBe(true)
  })

  it('un elemento deshabilitado no se mueve ni con mover todo', async () => {
    const wrapper = transfer()
    await option(wrapper, 'd').trigger('click')
    await option(wrapper, 'd').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await press(wrapper, 'move-all-right')
    expect(emitted(wrapper)).toEqual(['a', 'b', 'c', 'e'])
    expect(ids(wrapper, 'available')).toEqual(['d'])
    expect(option(wrapper, 'd').exists()).toBe(true)
  })

  it('conserva los ids que no estan en items al mover y al reordenar', async () => {
    const wrapper = transfer({ modelValue: ['zz', 'a', 'yy', 'b'] })
    await option(wrapper, 'b').trigger('click')
    await press(wrapper, 'up')
    expect(emitted(wrapper)).toEqual(['zz', 'b', 'yy', 'a'])
    await press(wrapper, 'move-all-left')
    expect(emitted(wrapper)).toEqual(['zz', 'yy'])
  })

  it('con varios asignados seleccionados no se puede reordenar', async () => {
    const wrapper = transfer({ modelValue: ['a', 'b'] })
    await option(wrapper, 'a').trigger('click')
    await option(wrapper, 'b').trigger('click')
    expect(button(wrapper, 'up').element.disabled).toBe(true)
    expect(button(wrapper, 'down').element.disabled).toBe(true)
  })

  it('con ids repetidos avisa y mover todo no duplica ni pierde', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const wrapper = transfer({
      items: [
        { id: 'a', label: 'Ana' },
        { id: 'a', label: 'Doble' },
        { id: 'b', label: 'Beto' },
      ],
    })
    await press(wrapper, 'move-all-right')
    expect(emitted(wrapper)).toEqual(['a', 'b'])
    expect(options(wrapper, 'assigned').map((row) => row.find('.li-title').text())).toEqual(['Ana', 'Beto'])
    expect(wrapper.findAll('.count').map((count) => count.text())).toEqual(['0 de 2', '2 de 2'])
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('NebulaTransfer'))
  })

  it('con ids repetidos en el valor reordena sin perder elementos', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const wrapper = transfer({ modelValue: ['a', 'a', 'b'] })
    expect(ids(wrapper, 'assigned')).toEqual(['a', 'b'])
    await option(wrapper, 'a').trigger('click')
    await press(wrapper, 'down')
    expect(emitted(wrapper)).toEqual(['b', 'a'])
  })

  it('repite el anuncio aunque el texto sea el mismo', async () => {
    const wrapper = transfer()
    const spoken = () => wrapper.find('[aria-live="polite"] span').element
    await option(wrapper, 'a').trigger('click')
    await press(wrapper, 'move-right')
    const first = spoken()
    await option(wrapper, 'b').trigger('click')
    await press(wrapper, 'move-right')
    expect(live(wrapper)).toBe('1 elemento movido a Asignados')
    expect(spoken()).not.toBe(first)
  })

  it('un arrastre sin cambio de posicion no emite', async () => {
    layoutRows()
    const wrapper = transfer({ modelValue: ['a', 'b'] })
    grip(wrapper, 'a').dispatchEvent(pointer('pointerdown'))
    window.dispatchEvent(pointer('pointermove', { clientY: 10 }))
    window.dispatchEvent(pointer('pointerup', { clientY: 10 }))
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('dentro de un dialogo Escape solo cancela el arrastre', async () => {
    layoutRows()
    const outer = vi.fn()
    const changes = vi.fn()
    mount(
      {
        render: () =>
          h(NebulaDialog, { modelValue: true, title: 'Asignar', 'onUpdate:modelValue': outer }, () =>
            h(NebulaTransfer, { items, modelValue: ['a', 'b', 'c'], 'onUpdate:modelValue': changes }),
          ),
      },
      { attachTo: document.body },
    )
    const handle = document.body.querySelector('[data-id="a"] .grip')!
    handle.dispatchEvent(pointer('pointerdown'))
    window.dispatchEvent(pointer('pointermove', { clientY: 110 }))
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    window.dispatchEvent(pointer('pointerup', { clientY: 110 }))
    await flushPromises()
    expect(outer).not.toHaveBeenCalled()
    expect(changes).not.toHaveBeenCalled()
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    expect(outer).toHaveBeenCalledWith(false)
  })

  it('un cambio externo del valor descarta el arrastre en curso', async () => {
    layoutRows()
    const wrapper = transfer({ modelValue: ['a', 'b', 'c'] })
    grip(wrapper, 'a').dispatchEvent(pointer('pointerdown'))
    window.dispatchEvent(pointer('pointermove', { clientY: 110 }))
    await wrapper.setProps({ modelValue: ['c', 'b', 'a'] })
    window.dispatchEvent(pointer('pointerup', { clientY: 110 }))
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(ids(wrapper, 'assigned')).toEqual(['c', 'b', 'a'])
  })
})

describe('NebulaTransfer', () => {
  it('mueve los dos seleccionados, actualiza contadores y anuncia', async () => {
    const wrapper = transfer()
    await option(wrapper, 'c').trigger('click')
    await option(wrapper, 'a').trigger('click')
    await press(wrapper, 'move-right')
    expect(emitted(wrapper)).toEqual(['a', 'c'])
    expect(ids(wrapper, 'available')).toEqual(['b', 'd', 'e'])
    expect(ids(wrapper, 'assigned')).toEqual(['a', 'c'])
    expect(wrapper.findAll('.count.n-num').map((count) => count.text())).toEqual(['3 de 5', '2 de 5'])
    expect(live(wrapper)).toBe('2 elementos movidos a Asignados')
    expect(options(wrapper, 'assigned').every((row) => row.attributes('aria-selected') === 'false')).toBe(true)
    expect(focused()).toBe('a')
  })

  it('al volver a disponibles anuncia en singular con los titulos propios', async () => {
    const wrapper = transfer({ modelValue: ['a'], titles: ['Sin rol', 'Con rol'] })
    await option(wrapper, 'a').trigger('click')
    await press(wrapper, 'move-left')
    expect(emitted(wrapper)).toEqual([])
    expect(live(wrapper)).toBe('1 elemento movido a Sin rol')
    expect(wrapper.findAll('.title').map((title) => title.text())).toEqual(['Sin rol', 'Con rol'])
  })

  it('Enter y doble clic mueven el elemento y el foco pasa a la lista destino', async () => {
    const wrapper = transfer()
    option(wrapper, 'b').element.focus()
    await option(wrapper, 'b').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(emitted(wrapper)).toEqual(['b'])
    expect(focused()).toBe('b')
    expect(document.activeElement!.closest('.side')!.classList.contains('assigned')).toBe(true)
    await option(wrapper, 'b').trigger('dblclick')
    await flushPromises()
    expect(emitted(wrapper)).toEqual([])
  })

  it('el foco se queda en el boton mientras siga habilitado', async () => {
    const wrapper = transfer({ modelValue: ['e'] })
    await option(wrapper, 'a').trigger('click')
    await option(wrapper, 'e').trigger('click')
    await press(wrapper, 'move-left')
    expect(button(wrapper, 'move-left').element.disabled).toBe(true)
    await press(wrapper, 'move-all-right')
    expect(emitted(wrapper)).toEqual(['a', 'b', 'c', 'e'])
  })

  it('subir y bajar reordenan, anuncian la posicion y conservan el foco', async () => {
    const wrapper = transfer({ modelValue: ['a', 'b', 'c'] })
    await option(wrapper, 'a').trigger('click')
    await press(wrapper, 'down')
    expect(emitted(wrapper)).toEqual(['b', 'a', 'c'])
    expect(ids(wrapper, 'assigned')).toEqual(['b', 'a', 'c'])
    expect(live(wrapper)).toBe('Elemento movido a la posición 2 de 3')
    expect(document.activeElement).toBe(button(wrapper, 'down').element)
    await press(wrapper, 'down')
    expect(button(wrapper, 'down').element.disabled).toBe(true)
    expect(document.activeElement).toBe(button(wrapper, 'up').element)
    await press(wrapper, 'up')
    await press(wrapper, 'up')
    expect(document.activeElement).toBe(button(wrapper, 'down').element)
  })

  it('arrastrar el asa previsualiza y al soltar emite el nuevo orden', async () => {
    layoutRows()
    const wrapper = transfer({ modelValue: ['a', 'b', 'c'] })
    grip(wrapper, 'a').dispatchEvent(pointer('pointerdown'))
    window.dispatchEvent(pointer('pointermove', { clientY: 110 }))
    await flushPromises()
    expect(ids(wrapper, 'assigned')).toEqual(['b', 'c', 'a'])
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(option(wrapper, 'a').find('.grip').classes()).toContain('dragging')
    window.dispatchEvent(pointer('pointerup', { clientY: 110 }))
    await flushPromises()
    expect(emitted(wrapper)).toEqual(['b', 'c', 'a'])
    expect(live(wrapper)).toBe('Elemento movido a la posición 3 de 3')
  })

  it('pulsar el asa no selecciona ni mueve', async () => {
    const wrapper = transfer({ modelValue: ['a'] })
    await option(wrapper, 'a').find('.grip').trigger('click')
    await option(wrapper, 'a').find('.grip').trigger('dblclick')
    expect(option(wrapper, 'a').attributes('aria-selected')).toBe('false')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('cada boton de solo icono tiene etiqueta y los textos salen en ingles', async () => {
    setLocale('en')
    const wrapper = transfer()
    expect(wrapper.findAll('button.btn').map((item) => item.attributes('aria-label'))).toEqual([
      'Move selection to Assigned',
      'Move all to Assigned',
      'Move selection to Available',
      'Move all to Available',
      'Move selected item up',
      'Move selected item down',
    ])
    expect(wrapper.findAll('button.btn').every((item) => item.findComponent(NebulaIcon).exists())).toBe(true)
    await press(wrapper, 'move-all-right')
    expect(live(wrapper)).toBe('4 items moved to Assigned')
  })

  it('en movil apila las listas', () => {
    fakeSurfaces(true)
    expect(transfer().find('.n-transfer').classes()).toContain('stacked')
  })
})
