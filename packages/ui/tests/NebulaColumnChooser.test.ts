import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { NebulaColumnChooser, NebulaDialog } from '../src'
import type { ColumnChoice } from '../src'
import { isFixed, selectionOf, setVisible } from '../src/utils/columns'
import { moveItem } from '../src/utils/list'
import { setLocale } from '../src/utils/i18n'

const columns = (): ColumnChoice[] => [
  { key: 'folio', label: 'Folio', visible: true, locked: true },
  { key: 'client', label: 'Cliente', visible: true },
  { key: 'amount', label: 'Importe', visible: true },
  { key: 'state', label: 'Estado', visible: false },
]

const wrappers: { unmount(): void }[] = []
const chooser = (list = columns(), extra: Record<string, unknown> = {}) => {
  const wrapper = mount(NebulaColumnChooser, { props: { columns: list, ...extra }, attachTo: document.body })
  wrappers.push(wrapper)
  return wrapper
}
type Wrapper = ReturnType<typeof chooser>

const names = (wrapper: Wrapper) => wrapper.findAll('.name').map((name) => name.text())
const button = (wrapper: Wrapper, label: string) => wrapper.find<HTMLButtonElement>(`button[aria-label="${label}"]`)
const lastColumns = (wrapper: Wrapper) => wrapper.emitted('update:columns')!.at(-1)![0] as ColumnChoice[]

const layout = (wrapper: Wrapper) =>
  wrapper.findAll('li').forEach((item, index) => {
    item.element.getBoundingClientRect = () => ({ top: index * 40, bottom: index * 40 + 40 }) as DOMRect
  })
const pointer = (type: string, init: PointerEventInit = {}) => window.dispatchEvent(new PointerEvent(type, { buttons: 1, ...init }))
const grab = async (wrapper: Wrapper, row: number, button = 0) => {
  layout(wrapper)
  await wrapper.findAll('.grip')[row].trigger('pointerdown', { button })
}

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
  vi.restoreAllMocks()
  setLocale('es')
  document.body.innerHTML = ''
})

describe('utils/columns', () => {
  it('mueve sin mutar y devuelve la misma lista si no hay cambio', () => {
    const list = ['a', 'b', 'c']
    expect(moveItem(list, 0, 2)).toEqual(['b', 'c', 'a'])
    expect(moveItem(list, 2, 0)).toEqual(['c', 'a', 'b'])
    expect(list).toEqual(['a', 'b', 'c'])
    for (const [from, to] of [
      [0, -1],
      [2, 9],
      [1, 1],
      [-1, 0],
      [3, 0],
    ]) {
      expect(moveItem(list, from, to)).toBe(list)
    }
  })

  it('bloquea las fijas y la ultima visible', () => {
    const list: ColumnChoice[] = [
      { key: 'a', label: 'A', visible: true },
      { key: 'b', label: 'B', visible: false },
      { key: 'c', label: 'C', visible: false, locked: true },
    ]
    expect(list.map((column) => isFixed(list, column))).toEqual([true, false, true])
    expect(setVisible(list, 'b', true)[1].visible).toBe(true)
    expect(list[1].visible).toBe(false)
    expect(selectionOf(list)).toEqual({ visible: ['a'], order: ['a', 'b', 'c'] })
  })
})

describe('NebulaColumnChooser', () => {
  it('es un grupo con titulo, una casilla por columna y deshabilita la fija', () => {
    const wrapper = chooser()
    const title = wrapper.find('.title')
    expect([wrapper.attributes('role'), wrapper.attributes('aria-labelledby')]).toEqual(['group', title.attributes('id')])
    const boxes = wrapper.findAll('[role=checkbox]')
    expect(boxes.map((box) => box.attributes('aria-label'))).toEqual(['Folio', 'Cliente', 'Importe', 'Estado'])
    expect(boxes.map((box) => box.attributes('disabled') !== undefined)).toEqual([true, false, false, false])
  })

  it('ocultar emite la lista completa sin mutar la entrada', async () => {
    const source = columns()
    const wrapper = chooser(source)
    await wrapper.find('[aria-label="Cliente"]').trigger('click')
    expect(lastColumns(wrapper).map((column) => column.visible)).toEqual([true, false, true, false])
    expect(source.map((column) => column.visible)).toEqual([true, true, true, false])
    expect(wrapper.emitted('change')).toEqual([[{ visible: ['folio', 'amount'], order: ['folio', 'client', 'amount', 'state'] }]])
  })

  it('la ultima visible no se puede ocultar', async () => {
    const wrapper = chooser([
      { key: 'a', label: 'A', visible: true },
      { key: 'b', label: 'B', visible: false },
    ])
    await wrapper.find('[aria-label="A"]').trigger('click')
    expect(wrapper.emitted('update:columns')).toBeUndefined()
  })

  it('deshabilita los extremos', () => {
    const wrapper = chooser()
    expect(button(wrapper, 'Subir Folio').element.disabled).toBe(true)
    expect(button(wrapper, 'Bajar Estado').element.disabled).toBe(true)
    expect(button(wrapper, 'Subir Cliente').element.disabled).toBe(false)
  })

  it('bajar intercambia, anuncia y conserva el foco en el mismo boton', async () => {
    const wrapper = chooser()
    button(wrapper, 'Bajar Folio').element.focus()
    await button(wrapper, 'Bajar Folio').trigger('click')
    await nextTick()
    expect(names(wrapper)).toEqual(['Cliente', 'Folio', 'Importe', 'Estado'])
    expect(wrapper.emitted('change')!.at(-1)).toEqual([{ visible: ['client', 'folio', 'amount'], order: ['client', 'folio', 'amount', 'state'] }])
    expect(wrapper.find('[role=status]').text()).toBe('Columna Folio en posición 2')
    expect(document.activeElement).toBe(button(wrapper, 'Bajar Folio').element)
  })

  it('al llegar a un extremo el foco pasa al boton opuesto', async () => {
    const wrapper = chooser()
    await button(wrapper, 'Subir Cliente').trigger('click')
    await nextTick()
    expect(document.activeElement).toBe(button(wrapper, 'Bajar Cliente').element)
    await button(wrapper, 'Bajar Importe').trigger('click')
    await nextTick()
    expect(document.activeElement).toBe(button(wrapper, 'Subir Importe').element)
  })

  it('en modo controlado no reordena hasta que la aplicacion actualiza', async () => {
    const source = columns()
    const wrapper = chooser(source, { 'onUpdate:columns': () => {} })
    await button(wrapper, 'Bajar Folio').trigger('click')
    expect(names(wrapper)).toEqual(['Folio', 'Cliente', 'Importe', 'Estado'])
    await wrapper.setProps({ columns: lastColumns(wrapper) })
    expect(names(wrapper)).toEqual(['Cliente', 'Folio', 'Importe', 'Estado'])
  })

  it('arrastrar por el asa mueve la columna y emite una sola vez', async () => {
    const wrapper = chooser()
    await grab(wrapper, 0)
    pointer('pointermove', { clientY: 100 })
    await nextTick()
    expect(wrapper.findAll('li')[0].classes()).toContain('dragging')
    expect(wrapper.findAll('li')[2].classes()).toContain('over')
    expect(wrapper.emitted('update:columns')).toBeUndefined()
    pointer('pointerup')
    await nextTick()
    expect(names(wrapper)).toEqual(['Cliente', 'Importe', 'Folio', 'Estado'])
    expect(wrapper.emitted('update:columns')).toHaveLength(1)
    expect(wrapper.find('[role=status]').text()).toBe('Columna Folio en posición 3')
    expect(wrapper.find('li.dragging').exists()).toBe(false)
  })

  it('soltar por debajo de la lista lleva al final y por encima al principio', async () => {
    const wrapper = chooser()
    await grab(wrapper, 0)
    pointer('pointermove', { clientY: 190 })
    pointer('pointerup')
    await nextTick()
    expect(names(wrapper).at(-1)).toBe('Folio')
    await grab(wrapper, 3)
    pointer('pointermove', { clientY: -30 })
    pointer('pointerup')
    await nextTick()
    expect(names(wrapper)[0]).toBe('Folio')
  })

  it.each([
    ['Escape', () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))],
    ['pointercancel', () => pointer('pointercancel')],
    ['soltar el boton fuera', () => pointer('pointermove', { clientY: 100, buttons: 0 })],
  ])('%s cancela el arrastre', async (_, cancel) => {
    const wrapper = chooser()
    await grab(wrapper, 0)
    pointer('pointermove', { clientY: 100 })
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }))
    cancel()
    pointer('pointerup')
    await nextTick()
    expect(wrapper.emitted('update:columns')).toBeUndefined()
    expect(wrapper.find('li.dragging').exists()).toBe(false)
  })

  it('sin movimiento, con boton secundario o en su sitio no emite', async () => {
    const wrapper = chooser()
    await grab(wrapper, 0)
    pointer('pointerup')
    await grab(wrapper, 0, 2)
    pointer('pointermove', { clientY: 100 })
    pointer('pointerup')
    await grab(wrapper, 1)
    pointer('pointermove', { clientY: 50 })
    pointer('pointerup')
    expect(wrapper.emitted('update:columns')).toBeUndefined()
  })

  it('al desmontar durante un arrastre retira sus escuchas', async () => {
    const wrapper = chooser()
    const remove = vi.spyOn(window, 'removeEventListener')
    await grab(wrapper, 0)
    remove.mockClear()
    wrapper.unmount()
    wrappers.length = 0
    expect(remove.mock.calls.map(([type]) => type)).toEqual(['pointermove', 'pointerup', 'pointercancel', 'keydown'])
  })

  it('restablecer solo avisa y nada se persiste', async () => {
    const local = vi.spyOn(Storage.prototype, 'setItem')
    const wrapper = chooser()
    await wrapper.find('button.reset').trigger('click')
    await wrapper.find('[aria-label="Cliente"]').trigger('click')
    await button(wrapper, 'Bajar Folio').trigger('click')
    expect(wrapper.emitted('reset')).toHaveLength(1)
    expect(local).not.toHaveBeenCalled()
  })

  it('usa el diccionario en español e ingles', async () => {
    const texts = async () => {
      const wrapper = chooser()
      await button(wrapper, wrapper.findAll('button.move')[1].attributes('aria-label')!).trigger('click')
      return [
        wrapper.find('.title').text(),
        wrapper.find('button.reset').text(),
        ...wrapper
          .findAll('li')[0]
          .findAll('button.move')
          .map((item) => item.attributes('aria-label')),
        wrapper.find('[role=status]').text(),
      ]
    }
    expect(await texts()).toEqual(['Columnas', 'Restablecer', 'Subir Cliente', 'Bajar Cliente', 'Columna Folio en posición 2'])
    setLocale('en')
    expect(await texts()).toEqual(['Columns', 'Reset', 'Move Cliente up', 'Move Cliente down', 'Column Folio at position 2'])
  })
})

describe('NebulaColumnChooser: arrastre', () => {
  const box = (top: number, bottom: number) => () => ({ top, bottom, left: 0, right: 200 }) as DOMRect
  const placed = (wrapper: Wrapper) => wrapper.findAll('li').forEach((item, index) => (item.element.getBoundingClientRect = box(index * 40, index * 40 + 40)))

  it.each([
    { clientX: 100, clientY: 600 },
    { clientX: 100, clientY: -200 },
    { clientX: 700, clientY: 60 },
  ])('soltar lejos de la lista en $clientX,$clientY cancela', async (point) => {
    const wrapper = chooser()
    await wrapper.findAll('.grip')[0].trigger('pointerdown', { button: 0 })
    placed(wrapper)
    pointer('pointermove', { clientX: 100, clientY: 100 })
    pointer('pointermove', point)
    pointer('pointerup', point)
    await nextTick()
    expect(wrapper.emitted('update:columns')).toBeUndefined()
  })

  it('arrastrar al borde de un contenedor desplaza y soltar detiene el desplazamiento', async () => {
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => frames.push(callback))
    vi.stubGlobal('cancelAnimationFrame', () => void frames.splice(0))
    const scroller = document.createElement('div')
    scroller.style.overflowY = 'auto'
    Object.defineProperties(scroller, { scrollHeight: { value: 400 }, clientHeight: { value: 100 } })
    scroller.getBoundingClientRect = box(0, 100)
    document.body.append(scroller)
    const wrapper = mount(NebulaColumnChooser, { props: { columns: columns() }, attachTo: scroller })
    wrappers.push(wrapper)
    await wrapper.findAll('.grip')[0].trigger('pointerdown', { button: 0 })
    placed(wrapper)
    pointer('pointermove', { clientX: 100, clientY: 95 })
    frames.shift()!(0)
    expect(scroller.scrollTop).toBeGreaterThan(0)
    pointer('pointerup', { clientX: 100, clientY: 95 })
    expect(frames).toHaveLength(0)
    vi.unstubAllGlobals()
  })
})

describe('NebulaColumnChooser dentro de NebulaDialog', () => {
  it('el primer Escape solo cancela el arrastre y el segundo cierra el dialogo', async () => {
    const dialog = mount(NebulaDialog, {
      props: { modelValue: true, title: 'Columnas' },
      slots: { default: () => h(NebulaColumnChooser, { columns: columns() }) },
      attachTo: document.body,
    })
    wrappers.push(dialog)
    await nextTick()
    const escape = () => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    document.body.querySelector('.grip')!.dispatchEvent(new PointerEvent('pointerdown', { button: 0, bubbles: true }))
    await nextTick()
    expect(document.body.querySelector('li.dragging')).not.toBeNull()
    escape()
    await nextTick()
    expect(document.body.querySelector('li.dragging')).toBeNull()
    expect(dialog.emitted('update:modelValue')).toBeUndefined()
    escape()
    expect(dialog.emitted('update:modelValue')).toEqual([[false]])
  })
})
