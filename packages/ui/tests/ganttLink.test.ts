import { afterEach, describe, expect, it, vi } from 'vitest'
import { beginLink } from '../src/utils/ganttLink'
import { decorateBars } from '../src/utils/ganttDom'
import { buildModel, toEngineTasks } from '../src/utils/ganttModel'
import { FakeGantt } from './support/fakeGantt'

const model = buildModel([
  { id: 'a', name: 'A', start: '2026-12-01', end: '2026-12-02' },
  { id: 'b', name: 'B', start: '2026-12-03', end: '2026-12-04' },
])

function setup() {
  const host = document.createElement('div')
  document.body.append(host)
  const engine = new FakeGantt(host, toEngineTasks(model.items), {})
  decorateBars(engine.$container, {
    items: new Map(model.items.map((item) => [item.key, item])),
    label: () => 'x',
    active: null,
    selected: null,
    readonly: false,
    handleRadius: 12,
  })
  const handle = engine.$container.querySelector('.link-handle') as Element
  const done = vi.fn()
  return { engine, handle, done, host }
}
const pointer = (type: string, init: Partial<PointerEventInit> = {}) => new PointerEvent(type, { bubbles: true, ...init })

afterEach(() => {
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

describe('beginLink', () => {
  it('no empieza si el asa no está en una barra', () => {
    const orphan = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
    expect(beginLink(document.createElementNS('http://www.w3.org/2000/svg', 'svg'), orphan, pointer('pointerdown'), vi.fn())).toBeNull()
  })

  it('dibuja una línea desde el asa y la sigue al mover el puntero', () => {
    const { engine, handle, done } = setup()
    beginLink(engine.$svg, handle, pointer('pointerdown', { clientX: 5, clientY: 6 }), done)
    const line = engine.$svg.querySelector('.link-preview') as SVGLineElement
    expect([line.getAttribute('x1'), line.getAttribute('y1')]).toEqual(['100', '30'])
    window.dispatchEvent(pointer('pointermove', { clientX: 50, clientY: 70 }))
    expect([line.getAttribute('x2'), line.getAttribute('y2')]).toEqual(['50', '70'])
  })

  it('al soltar sobre otra barra entrega ambas claves y limpia', () => {
    const { engine, handle, done } = setup()
    beginLink(engine.$svg, handle, pointer('pointerdown'), done)
    vi.spyOn(document, 'elementFromPoint').mockReturnValue(engine.$container.querySelectorAll('.bar')[1])
    window.dispatchEvent(pointer('pointerup', { clientX: 1, clientY: 2 }))
    expect(done).toHaveBeenCalledWith('t0', 't1')
    expect(engine.$svg.querySelector('.link-preview')).toBeNull()
    window.dispatchEvent(pointer('pointerup'))
    expect(done).toHaveBeenCalledTimes(1)
  })

  it('al soltar fuera de una barra entrega null', () => {
    const { engine, handle, done } = setup()
    beginLink(engine.$svg, handle, pointer('pointerdown'), done)
    vi.spyOn(document, 'elementFromPoint').mockReturnValue(null)
    window.dispatchEvent(pointer('pointerup'))
    expect(done).toHaveBeenCalledWith('t0', null)
  })

  it('pointercancel cancela con null', () => {
    const { engine, handle, done } = setup()
    beginLink(engine.$svg, handle, pointer('pointerdown'), done)
    window.dispatchEvent(pointer('pointercancel'))
    expect(done).toHaveBeenCalledWith('t0', null)
    expect(engine.$svg.querySelector('.link-preview')).toBeNull()
  })

  it('cancel() retira todo sin avisar', () => {
    const { engine, handle, done } = setup()
    const session = beginLink(engine.$svg, handle, pointer('pointerdown'), done)
    session?.cancel()
    window.dispatchEvent(pointer('pointerup'))
    window.dispatchEvent(pointer('pointercancel'))
    expect(done).not.toHaveBeenCalled()
    expect(engine.$svg.querySelector('.link-preview')).toBeNull()
  })
})
