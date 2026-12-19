import { describe, expect, it, vi } from 'vitest'
import { barKey, barWrappers, decorateBars, rove, stripEngineExtras } from '../src/utils/ganttDom'
import { buildModel } from '../src/utils/ganttModel'
import { FakeGantt } from './support/fakeGantt'
import { toEngineTasks } from '../src/utils/ganttModel'

const model = buildModel([
  { id: 'a', name: 'A', start: '2026-12-01', end: '2026-12-02' },
  { id: 'b', name: 'B', start: '2026-12-03', end: '2026-12-04' },
])
const byKey = new Map(model.items.map((item) => [item.key, item]))

function board(options: Partial<Parameters<typeof decorateBars>[1]> = {}, view = 'Week') {
  const host = document.createElement('div')
  const engine = new FakeGantt(host, toEngineTasks(model.items), { view_mode: view })
  const label = vi.fn((item: { name: string }) => `Etiqueta ${item.name}`)
  const active = decorateBars(engine.$container, { items: byKey, label, active: null, selected: null, readonly: false, handleRadius: 12, ...options })
  return { engine, container: engine.$container, active, label }
}

describe('stripEngineExtras', () => {
  it('quita animaciones, extras y la ventana emergente', () => {
    const { container } = board()
    container.append(Object.assign(document.createElement('div'), { className: 'popup-wrapper' }))
    stripEngineExtras(container)
    expect(container.querySelector('animate, .extras, .popup-wrapper')).toBeNull()
  })
})

describe('decorateBars', () => {
  it('da rol, nombre y tabindex itinerante a cada barra', () => {
    const { container, active } = board()
    const [first, second] = barWrappers(container)
    expect(active).toBe('t0')
    expect([first.getAttribute('role'), first.getAttribute('aria-label'), first.getAttribute('tabindex')]).toEqual(['button', 'Etiqueta A', '0'])
    expect(second.getAttribute('tabindex')).toBe('-1')
    expect(container.hasAttribute('tabindex')).toBe(false)
  })

  it('respeta la barra activa indicada y marca la elegida', () => {
    const { container, active } = board({ active: 't1', selected: 't1' })
    const [first, second] = barWrappers(container)
    expect(active).toBe('t1')
    expect([first.getAttribute('tabindex'), second.getAttribute('tabindex')]).toEqual(['-1', '0'])
    expect(second.getAttribute('aria-current')).toBe('true')
    expect(second.classList.contains('is-selected')).toBe(true)
    expect(first.hasAttribute('aria-current')).toBe(false)
  })

  it('quita la marca de elegida al deshacer la selección', () => {
    const { container } = board({ selected: 't0' })
    decorateBars(container, { items: byKey, label: () => 'x', active: null, selected: null, readonly: false, handleRadius: 12 })
    expect(barWrappers(container)[0].hasAttribute('aria-current')).toBe(false)
  })

  it('añade el asa de dependencia en la esquina y no la duplica al repetir', () => {
    const { container } = board()
    decorateBars(container, { items: byKey, label: () => 'x', active: null, selected: null, readonly: false, handleRadius: 12 })
    const handles = container.querySelectorAll('.link-handle')
    expect(handles).toHaveLength(2)
    expect([handles[0].getAttribute('cx'), handles[0].getAttribute('cy'), handles[0].getAttribute('r')]).toEqual(['100', '30', '12'])
    expect(handles[0].getAttribute('aria-hidden')).toBe('true')
  })

  it('el asa detiene mousedown para no mover la barra', () => {
    const { container } = board()
    const outer = vi.fn()
    container.querySelector('.bar-wrapper')!.addEventListener('mousedown', outer)
    container.querySelector('.link-handle')!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    expect(outer).not.toHaveBeenCalled()
  })

  it('en solo lectura no hay asas', () => {
    expect(board({ readonly: true }).container.querySelector('.link-handle')).toBeNull()
  })

  it('amplía el área de toque de una barra más angosta que el objetivo mínimo', () => {
    const { container } = board({}, 'Month')
    const areas = container.querySelectorAll('.hit-area')
    expect(areas).toHaveLength(1)
    expect([areas[0].getAttribute('x'), areas[0].getAttribute('width')]).toEqual(['-10', '24'])
    expect(container.querySelectorAll('.bar-wrapper')[0].firstElementChild).toBe(areas[0])
  })

  it('con el contenedor sin barras lo vuelve enfocable', () => {
    const container = document.createElement('div')
    expect(decorateBars(container, { items: byKey, label: () => 'x', active: null, selected: null, readonly: false, handleRadius: 12 })).toBeNull()
    expect(container.getAttribute('tabindex')).toBe('0')
  })

  it('ignora barras que no pertenecen al modelo y las que no tienen rectángulo', () => {
    const container = document.createElement('div')
    container.innerHTML = '<svg><g class="bar-wrapper" data-id="x"></g><g class="bar-wrapper" data-id="t0"></g></svg>'
    expect(decorateBars(container, { items: byKey, label: () => 'x', active: null, selected: null, readonly: false, handleRadius: 12 })).toBe('t0')
    expect(container.querySelector('.link-handle')).toBeNull()
  })
})

describe('barKey y rove', () => {
  it('encuentra la clave desde un descendiente', () => {
    const { container } = board()
    expect(barKey(container.querySelector('.bar'))).toBe('t0')
    expect(barKey(container)).toBeNull()
    expect(barKey(null)).toBeNull()
    expect(barKey(window)).toBeNull()
  })

  it('rove deja una sola barra en la secuencia de tabulación', () => {
    const { container } = board()
    rove(container, 't1')
    expect(barWrappers(container).map((wrapper) => wrapper.getAttribute('tabindex'))).toEqual(['-1', '0'])
  })
})
