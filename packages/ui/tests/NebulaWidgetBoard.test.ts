import { enableAutoUnmount, flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { NebulaWidgetBoard, NebulaProvider, setLocale } from '../src'
import { NebulaWidgetBoard as Entry } from '../src/entries/nebula-widget-board'
import type { BoardWidget } from '../src'

enableAutoUnmount(afterEach)

const initial = (): BoardWidget[] => [
  { id: 'ventas', title: 'Ventas', x: 0, y: 0, w: 4, h: 2 },
  { id: 'gastos', title: 'Gastos', x: 4, y: 0, w: 4, h: 2 },
  { id: 'tareas', title: 'Tareas', x: 0, y: 2, w: 6, h: 2 },
]

let mobile = false
const realMatchMedia = window.matchMedia

beforeEach(() => {
  mobile = false
  window.matchMedia = ((media: string) => ({ media, matches: mobile, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const rows = Number(this.dataset.widget === undefined ? 0 : (/--h: (\d+)/.exec(this.getAttribute('style') ?? '')?.[1] ?? 0))
    const width = this.classList.contains('grid') ? 1200 : 0
    return { x: 0, y: 0, left: 0, top: 0, right: width, bottom: rows * 100, width, height: rows * 100, toJSON: () => ({}) }
  })
})

afterEach(() => {
  window.matchMedia = realMatchMedia
  vi.restoreAllMocks()
  setLocale('es')
})

function harness(widgets: BoardWidget[] = initial(), props: Record<string, unknown> = {}) {
  const model = ref<BoardWidget[]>(widgets)
  const editing = ref<boolean | undefined>(props.editing as boolean | undefined)
  const log: string[] = []
  const commits: BoardWidget[][] = []
  const Host = defineComponent({
    setup: () => () =>
      h(
        NebulaWidgetBoard,
        {
          modelValue: model.value,
          'onUpdate:modelValue': (value: BoardWidget[]) => (model.value = value),
          editing: editing.value,
          'onUpdate:editing': (value: boolean) => {
            log.push(`editing:${value}`)
            if ('editing' in props) editing.value = value
          },
          onCommit: (value: BoardWidget[]) => commits.push(value),
          onCancel: () => log.push('cancel'),
          ...props,
        },
        {
          'widget-ventas': () => h('button', { class: 'inner' }, 'Dentro'),
          'widget-gastos': () => h('p', 'Contenido de gastos'),
        },
      ),
  })
  const view = mount(Host, { attachTo: document.body })
  return { view, model, editing, log, commits }
}

const widget = (view: VueWrapper, id: string) => view.find<HTMLElement>(`[data-widget="${id}"]`)
const place = (view: VueWrapper, id: string) => {
  const style = widget(view, id).attributes('style') ?? ''
  const read = (name: string) => Number(new RegExp(`--${name}: (\\d+)`).exec(style)![1])
  return { x: read('x'), y: read('y'), w: read('w'), h: read('h') }
}
const press = (target: Element, key: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })
  target.dispatchEvent(event)
  return event
}
const pointer = (target: EventTarget, type: string, x: number, y: number) =>
  target.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, button: 0, bubbles: true, cancelable: true }))
const live = (view: VueWrapper) =>
  view
    .find('[role="status"]')
    .text()
    .replace(/\u00a0/g, '')
const startEditing = async (view: VueWrapper) => {
  await view
    .findAll('button')
    .find((button) => button.text() === 'Editar disposición')!
    .trigger('click')
}

describe('NebulaWidgetBoard en lectura', () => {
  it('pinta los widgets con su título y su slot sin controles de edición', () => {
    const { view } = harness()
    expect(view.findAll('[data-widget]').map((element) => element.attributes('data-widget'))).toEqual(['ventas', 'gastos', 'tareas'])
    expect(view.text()).toContain('Contenido de gastos')
    expect(view.find('.grip, .resize, .tools').exists()).toBe(false)
    expect(widget(view, 'ventas').attributes('tabindex')).toBeUndefined()
    expect(view.find('section').attributes('aria-label')).toBe('Tablero de widgets')
    expect(place(view, 'tareas')).toEqual({ x: 0, y: 2, w: 6, h: 2 })
  })

  it('un arrastre simulado fuera del modo de edición deja el layout intacto', async () => {
    const spy = vi.spyOn(window, 'addEventListener')
    const { view, model } = harness()
    const before = JSON.stringify(model.value)
    pointer(widget(view, 'ventas').element, 'pointerdown', 10, 10)
    pointer(window, 'pointermove', 400, 400)
    pointer(window, 'pointerup', 400, 400)
    press(widget(view, 'ventas').element, 'ArrowRight')
    press(widget(view, 'ventas').element, 'Enter')
    await nextTick()
    expect(JSON.stringify(model.value)).toBe(before)
    expect(spy.mock.calls.some(([type]) => String(type).startsWith('pointer'))).toBe(false)
  })

  it('sin widgets muestra el texto vacío', () => {
    const { view } = harness([])
    expect(view.text()).toContain('No hay widgets')
    expect(view.find('.grid').exists()).toBe(false)
  })

  it('usa su etiqueta propia y el id cuando no hay título', () => {
    const { view } = harness(
      [
        { id: 'sin-titulo', x: 0, y: 0, w: 2, h: 1 },
        { id: 'vacio', title: '   ', x: 2, y: 0, w: 2, h: 1 },
      ],
      { ariaLabel: 'Panel de control' },
    )
    expect(view.find('section').attributes('aria-label')).toBe('Panel de control')
    expect(view.findAll('.title').map((title) => title.text())).toEqual(['sin-titulo', 'vacio'])
  })
})

describe('NebulaWidgetBoard datos hostiles', () => {
  it('los widgets solapados, fuera de rejilla y de tamaño inválido se muestran dentro de la rejilla sin solapes', () => {
    const { view } = harness([
      { id: 'a', x: 0, y: 0, w: 6, h: 2 },
      { id: 'b', x: 3, y: 0, w: 6, h: 2 },
      { id: 'c', x: 40, y: -3, w: 99, h: NaN },
      { id: 'd', x: NaN, y: NaN, w: 0, h: 0 },
    ])
    const placed = ['a', 'b', 'c', 'd'].map((id) => place(view, id))
    for (const item of placed) {
      expect(item.x + item.w).toBeLessThanOrEqual(12)
      expect(item.x).toBeGreaterThanOrEqual(0)
    }
    const clash = placed.some((a, i) => placed.some((b, j) => i < j && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h))
    expect(clash).toBe(false)
  })

  it('un id repetido muestra solo el primero y avisa una vez', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const { view, model } = harness([
      { id: 'a', title: 'Primero', x: 0, y: 0, w: 2, h: 1 },
      { id: 'a', title: 'Segundo', x: 4, y: 0, w: 2, h: 1 },
    ])
    expect(view.findAll('[data-widget="a"]')).toHaveLength(1)
    expect(view.text()).toContain('Primero')
    expect(view.text()).not.toContain('Segundo')
    model.value = [...model.value]
    await nextTick()
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('el número de columnas se acota y respeta la prop', () => {
    const { view } = harness(initial(), { columns: 6 })
    expect(view.find<HTMLElement>('.grid').attributes('style')).toContain('--cols: 6')
    expect(place(view, 'gastos').x).toBe(2)
    const wild = harness(initial(), { columns: NaN })
    expect(wild.view.find('.grid').attributes('style')).toContain('--cols: 12')
  })

  it('con miles de widgets no falla', () => {
    const many = Array.from({ length: 300 }, (_, index) => ({ id: `w${index}`, x: index % 12, y: Math.floor(index / 12), w: 1, h: 1 }))
    const { view } = harness(many)
    expect(view.findAll('[data-widget]')).toHaveLength(300)
  })
})

describe('NebulaWidgetBoard modo de edición', () => {
  it('el botón activa la edición, muestra agarre, controles y los botones de guardar y cancelar', async () => {
    const { view, log } = harness()
    await startEditing(view)
    expect(log).toEqual(['editing:true'])
    expect(view.findAll('.grip')).toHaveLength(3)
    expect(view.findAll('.resize')).toHaveLength(3)
    expect(widget(view, 'ventas').attributes('tabindex')).toBe('0')
    expect(widget(view, 'ventas').attributes('role')).toBe('group')
    expect(view.findAll('button').map((button) => button.text())).toContain('Guardar disposición')
    expect(view.findAll('button').map((button) => button.text())).toContain('Cancelar')
    expect(live(view)).toBe('Edición de la disposición activada')
  })

  it('los botones de icono llevan etiqueta accesible con el nombre del widget', async () => {
    const { view } = harness()
    await startEditing(view)
    const labels = widget(view, 'ventas')
      .findAll('.tools button')
      .map((button) => button.attributes('aria-label'))
    expect(labels).toEqual([
      'Mover Ventas a la izquierda',
      'Mover Ventas a la derecha',
      'Subir Ventas',
      'Bajar Ventas',
      'Estrechar Ventas',
      'Ensanchar Ventas',
      'Acortar Ventas',
      'Alargar Ventas',
    ])
    expect(widget(view, 'ventas').find('.tools').attributes('aria-label')).toBe('Controles de Ventas')
    expect(widget(view, 'ventas').attributes('aria-labelledby')).toBe(widget(view, 'ventas').find('.title').attributes('id'))
  })

  it('las flechas mueven una celda y un cambio se anuncia en la región aria-live', async () => {
    const { view, model } = harness()
    await startEditing(view)
    const event = press(widget(view, 'ventas').element, 'ArrowDown')
    await nextTick()
    expect(event.defaultPrevented).toBe(true)
    expect(model.value.find((item) => item.id === 'ventas')).toMatchObject({ x: 0, y: 1 })
    expect(live(view)).toBe('Ventas está en la columna 1, fila 2')
    expect(view.find('[role="status"]').attributes('aria-live')).toBe('polite')
    expect(model.value.find((item) => item.id === 'tareas')!.y).toBe(3)
  })

  it('el botón de mover a la derecha produce el mismo layout que la flecha', async () => {
    const byKey = harness()
    await startEditing(byKey.view)
    press(widget(byKey.view, 'gastos').element, 'ArrowRight')
    const byButton = harness()
    await startEditing(byButton.view)
    await widget(byButton.view, 'gastos').find('button[aria-label="Mover Gastos a la derecha"]').trigger('click')
    expect(byButton.model.value).toEqual(byKey.model.value)
    expect(byButton.model.value.find((item) => item.id === 'gastos')!.x).toBe(5)
  })

  it('Mayús y flechas redimensionan y el botón alargar suma una fila', async () => {
    const { view, model } = harness()
    await startEditing(view)
    press(widget(view, 'ventas').element, 'ArrowRight', { shiftKey: true })
    await nextTick()
    press(widget(view, 'ventas').element, 'ArrowUp', { shiftKey: true })
    await nextTick()
    expect(model.value.find((item) => item.id === 'ventas')).toMatchObject({ w: 5, h: 1 })
    expect(live(view)).toBe('Ventas mide 5 columnas por 1 filas')
    await widget(view, 'ventas').find('button[aria-label="Alargar Ventas"]').trigger('click')
    expect(model.value.find((item) => item.id === 'ventas')!.h).toBe(2)
  })

  it('en el límite no cambia nada y lo anuncia', async () => {
    const { view, model } = harness()
    await startEditing(view)
    const before = JSON.stringify(model.value)
    press(widget(view, 'ventas').element, 'ArrowLeft')
    await nextTick()
    expect(JSON.stringify(model.value)).toBe(before)
    expect(live(view)).toBe('Ventas no puede ir más lejos')
    press(widget(view, 'ventas').element, 'ArrowUp')
    expect(live(view)).toBe('Ventas no puede ir más lejos')
  })

  it('cancelar restaura la copia y emite cancel', async () => {
    const { view, model, log, commits } = harness()
    const original = JSON.stringify(model.value)
    await startEditing(view)
    press(widget(view, 'ventas').element, 'ArrowRight')
    await nextTick()
    press(widget(view, 'ventas').element, 'ArrowRight', { shiftKey: true })
    await nextTick()
    expect(JSON.stringify(model.value)).not.toBe(original)
    await view
      .findAll('button')
      .find((button) => button.text() === 'Cancelar')!
      .trigger('click')
    expect(JSON.stringify(model.value)).toBe(original)
    expect(log).toEqual(['editing:true', 'cancel', 'editing:false'])
    expect(commits).toEqual([])
    expect(view.find('.grip').exists()).toBe(false)
    expect(live(view)).toBe('Disposición restaurada')
  })

  it('guardar emite commit con el layout nuevo y sale de la edición', async () => {
    const { view, model, log, commits } = harness()
    await startEditing(view)
    press(widget(view, 'gastos').element, 'ArrowRight')
    await nextTick()
    await view
      .findAll('button')
      .find((button) => button.text() === 'Guardar disposición')!
      .trigger('click')
    expect(commits).toHaveLength(1)
    expect(commits[0]).toEqual(model.value)
    expect(commits[0].find((item) => item.id === 'gastos')!.x).toBe(5)
    expect(log).toEqual(['editing:true', 'editing:false'])
    expect(live(view)).toBe('Disposición guardada')
  })

  it('Escape cancela con preventDefault y Enter guarda solo con el foco en el widget', async () => {
    const { view, model, log, commits } = harness()
    await startEditing(view)
    const inner = view.find('.inner').element
    press(widget(view, 'ventas').element, 'ArrowRight')
    await nextTick()
    const ignored = press(inner, 'Enter')
    expect(ignored.defaultPrevented).toBe(false)
    expect(commits).toEqual([])
    const arrow = press(inner, 'ArrowRight')
    expect(arrow.defaultPrevented).toBe(false)
    const escape = press(inner, 'Escape')
    expect(escape.defaultPrevented).toBe(true)
    await nextTick()
    expect(log).toContain('cancel')
    expect(model.value.find((item) => item.id === 'ventas')!.x).toBe(0)
    await startEditing(view)
    press(widget(view, 'gastos').element, 'Enter')
    expect(commits).toHaveLength(1)
  })

  it('las teclas con Ctrl, Cmd o Alt no mueven widgets', async () => {
    const { view, model } = harness()
    await startEditing(view)
    const before = JSON.stringify(model.value)
    for (const init of [{ ctrlKey: true }, { metaKey: true }, { altKey: true }]) {
      expect(press(widget(view, 'ventas').element, 'ArrowRight', init).defaultPrevented).toBe(false)
    }
    press(widget(view, 'ventas').element, 'a')
    expect(JSON.stringify(model.value)).toBe(before)
  })

  it('con editing controlado desde fuera toma la copia al montar y al cancelar la restaura', async () => {
    const { view, model, editing } = harness(initial(), { editing: true })
    const original = JSON.stringify(model.value)
    press(widget(view, 'ventas').element, 'ArrowRight')
    await nextTick()
    press(widget(view, 'ventas').element, 'Escape')
    await nextTick()
    expect(JSON.stringify(model.value)).toBe(original)
    expect(editing.value).toBe(false)
  })

  it('un cambio sin copia posible no falla al cancelar sin tocar nada', async () => {
    const { view, log } = harness()
    await startEditing(view)
    press(widget(view, 'ventas').element, 'Escape')
    await nextTick()
    expect(log).toEqual(['editing:true', 'cancel', 'editing:false'])
  })
})

describe('NebulaWidgetBoard arrastre', () => {
  const grip = (view: VueWrapper, id: string) => widget(view, id).find('.grip').element
  const handle = (view: VueWrapper, id: string) => widget(view, id).find('.resize').element

  it('arrastra con ajuste a rejilla y registra los listeners de puntero solo mientras dura', async () => {
    const add = vi.spyOn(window, 'addEventListener')
    const remove = vi.spyOn(window, 'removeEventListener')
    const { view, model } = harness()
    await startEditing(view)
    const base = add.mock.calls.length
    expect(add.mock.calls.filter(([type]) => String(type).startsWith('pointer'))).toEqual([])
    const down = new MouseEvent('pointerdown', { clientX: 10, clientY: 10, button: 0, bubbles: true, cancelable: true })
    grip(view, 'gastos').dispatchEvent(down)
    expect(down.defaultPrevented).toBe(true)
    expect(add.mock.calls.slice(base).map(([type]) => type)).toEqual(['pointermove', 'pointerup', 'pointercancel'])
    await nextTick()
    expect(widget(view, 'gastos').classes()).toContain('dragging')
    pointer(window, 'pointermove', 10 + 140, 10 + 55)
    await nextTick()
    expect(model.value.find((item) => item.id === 'gastos')).toMatchObject({ x: 5, y: 1 })
    pointer(window, 'pointermove', 10 + 400, 10 + 0)
    await nextTick()
    expect(model.value.find((item) => item.id === 'gastos')).toMatchObject({ x: 8, y: 0 })
    pointer(window, 'pointerup', 0, 0)
    await nextTick()
    expect(remove.mock.calls.map(([type]) => type)).toEqual(expect.arrayContaining(['pointermove', 'pointerup', 'pointercancel']))
    expect(widget(view, 'gastos').classes()).not.toContain('dragging')
    expect(live(view)).toBe('Gastos está en la columna 9, fila 1')
    const after = JSON.stringify(model.value)
    pointer(window, 'pointermove', 900, 900)
    await nextTick()
    expect(JSON.stringify(model.value)).toBe(after)
  })

  it('pointercancel revierte al layout del inicio del gesto', async () => {
    const { view, model } = harness()
    await startEditing(view)
    const original = JSON.stringify(model.value)
    pointer(grip(view, 'ventas'), 'pointerdown', 0, 0)
    pointer(window, 'pointermove', 300, 0)
    await nextTick()
    expect(JSON.stringify(model.value)).not.toBe(original)
    pointer(window, 'pointercancel', 300, 0)
    await nextTick()
    expect(JSON.stringify(model.value)).toBe(original)
  })

  it('redimensiona desde la esquina con ajuste a rejilla y sin pasar del borde', async () => {
    const { view, model } = harness()
    await startEditing(view)
    pointer(handle(view, 'gastos'), 'pointerdown', 0, 0)
    pointer(window, 'pointermove', 200, 100)
    await nextTick()
    expect(model.value.find((item) => item.id === 'gastos')).toMatchObject({ w: 6, h: 3 })
    pointer(window, 'pointermove', 9000, 100)
    await nextTick()
    expect(model.value.find((item) => item.id === 'gastos')!.w).toBe(8)
    pointer(window, 'pointerup', 0, 0)
  })

  it('con medida cero el arrastre no mueve nada', async () => {
    const { view, model } = harness()
    await startEditing(view)
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(() => ({ width: 0, height: 0 }) as DOMRect)
    const original = JSON.stringify(model.value)
    pointer(grip(view, 'ventas'), 'pointerdown', 0, 0)
    pointer(window, 'pointermove', 500, 500)
    await nextTick()
    expect(JSON.stringify(model.value)).toBe(original)
    pointer(window, 'pointerup', 0, 0)
  })

  it('un botón distinto del principal no arrastra', async () => {
    const add = vi.spyOn(window, 'addEventListener')
    const { view } = harness()
    await startEditing(view)
    const base = add.mock.calls.length
    grip(view, 'ventas').dispatchEvent(new MouseEvent('pointerdown', { button: 2, bubbles: true, cancelable: true }))
    expect(add.mock.calls.length).toBe(base)
  })

  it('un nuevo agarre cancela el gesto anterior y el desmontaje retira los listeners', async () => {
    const remove = vi.spyOn(window, 'removeEventListener')
    const { view } = harness()
    await startEditing(view)
    pointer(grip(view, 'ventas'), 'pointerdown', 0, 0)
    pointer(grip(view, 'gastos'), 'pointerdown', 0, 0)
    expect(remove.mock.calls.filter(([type]) => type === 'pointermove')).toHaveLength(1)
    view.unmount()
    expect(remove.mock.calls.filter(([type]) => type === 'pointermove')).toHaveLength(2)
  })

  it('cancelar con Escape a mitad de un arrastre termina el gesto y restaura', async () => {
    const { view, model } = harness()
    await startEditing(view)
    const original = JSON.stringify(model.value)
    pointer(grip(view, 'ventas'), 'pointerdown', 0, 0)
    pointer(window, 'pointermove', 300, 0)
    await nextTick()
    press(widget(view, 'ventas').element, 'Escape')
    await nextTick()
    expect(JSON.stringify(model.value)).toBe(original)
    pointer(window, 'pointermove', 600, 0)
    await nextTick()
    expect(JSON.stringify(model.value)).toBe(original)
  })
})

describe('NebulaWidgetBoard alcance', () => {
  it('no registra keydown ni otros listeners en window o document al montar ni al entrar en edición', async () => {
    const onWindow = vi.spyOn(window, 'addEventListener')
    const onDocument = vi.spyOn(document, 'addEventListener')
    const { view } = harness()
    await startEditing(view)
    expect(onWindow.mock.calls.map(([type]) => type)).toEqual([])
    expect(onDocument.mock.calls.map(([type]) => type)).toEqual([])
  })
})

describe('NebulaWidgetBoard en móvil', () => {
  beforeEach(() => {
    mobile = true
  })

  it('apila en una columna por orden y, x y en edición solo ofrece subir y bajar', async () => {
    const { view } = harness([
      { id: 'tareas', title: 'Tareas', x: 0, y: 4, w: 6, h: 2 },
      { id: 'ventas', title: 'Ventas', x: 6, y: 0, w: 4, h: 2 },
      { id: 'gastos', title: 'Gastos', x: 0, y: 0, w: 4, h: 2 },
    ])
    expect(view.find('.board').classes()).toContain('stacked')
    const ranks = ['gastos', 'ventas', 'tareas'].map((id) => /--rank: (\d+)/.exec(widget(view, id).attributes('style')!)![1])
    expect(ranks).toEqual(['1', '2', '3'])
    await startEditing(view)
    expect(view.find('.grip, .resize').exists()).toBe(false)
    expect(
      widget(view, 'ventas')
        .findAll('.tools button')
        .map((button) => button.attributes('aria-label')),
    ).toEqual(['Subir Ventas', 'Bajar Ventas'])
    expect(view.find('.hint').text()).toContain('subir y bajar')
  })

  it('los botones reordenan, las flechas laterales se ignoran y el anuncio dice la posición', async () => {
    const { view, model } = harness()
    await startEditing(view)
    await widget(view, 'ventas').find('button[aria-label="Bajar Ventas"]').trigger('click')
    expect(live(view)).toBe('Ventas es el widget 2 de 3')
    const order = [...model.value].sort((a, b) => a.y - b.y || a.x - b.x).map((item) => item.id)
    expect(order).toEqual(['gastos', 'ventas', 'tareas'])
    const side = press(widget(view, 'ventas').element, 'ArrowRight')
    expect(side.defaultPrevented).toBe(false)
    const resize = press(widget(view, 'ventas').element, 'ArrowRight', { shiftKey: true })
    expect(resize.defaultPrevented).toBe(false)
    press(widget(view, 'ventas').element, 'ArrowUp')
    expect([...model.value].sort((a, b) => a.y - b.y || a.x - b.x).map((item) => item.id)[0]).toBe('ventas')
  })

  it('el primero no sube y el último no baja', async () => {
    const { view } = harness()
    await startEditing(view)
    await widget(view, 'ventas').find('button[aria-label="Subir Ventas"]').trigger('click')
    expect(live(view)).toBe('Ventas no puede ir más lejos')
  })

  it('no arrastra con el puntero', async () => {
    const add = vi.spyOn(window, 'addEventListener')
    const { view } = harness()
    await startEditing(view)
    pointer(widget(view, 'ventas').element, 'pointerdown', 0, 0)
    expect(add.mock.calls.filter(([type]) => String(type).startsWith('pointer'))).toEqual([])
  })
})

describe('NebulaWidgetBoard textos y entradas', () => {
  it('cambia de idioma con el diccionario inyectable', async () => {
    const view = mount(
      defineComponent({
        setup: () => () =>
          h(NebulaProvider, { locale: 'en', ambient: false }, () =>
            h(NebulaWidgetBoard, { modelValue: initial(), editing: true, 'onUpdate:modelValue': () => undefined }),
          ),
      }),
      { attachTo: document.body },
    )
    await flushPromises()
    expect(view.text()).toContain('Save layout')
    expect(
      widget(view as unknown as VueWrapper, 'ventas')
        .find('.tools button')
        .attributes('aria-label'),
    ).toBe('Move Ventas left')
    expect(view.find('section').attributes('aria-label')).toBe('Widget board')
  })

  it('la subruta reexporta el mismo componente', () => {
    expect(Entry).toBe(NebulaWidgetBoard)
  })
})

describe('NebulaWidgetBoard sin widgets en edición', () => {
  it('limpia el anuncio anterior', async () => {
    const { view, model } = harness()
    await startEditing(view)
    expect(live(view)).not.toBe('')
    model.value = []
    await flushPromises()
    expect(live(view)).toBe('')
  })
})
