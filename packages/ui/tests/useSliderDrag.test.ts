import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { useSliderDrag } from '../src/utils/useSliderDrag'

const RECT = { left: 0, width: 200, top: 0, right: 200, bottom: 20, height: 20, x: 0, y: 0, toJSON: () => ({}) }

function setup(options: { rect?: boolean } = {}) {
  const moves: number[] = []
  let ends = 0
  const holder: { drag?: ReturnType<typeof useSliderDrag>; el?: HTMLElement } = {}
  const Host = defineComponent({
    setup() {
      const lane = ref<HTMLElement | null>(null)
      holder.drag = useSliderDrag(lane, () => ({ min: 0, max: 100, step: 1 }), { move: (value) => moves.push(value), end: () => (ends += 1) })
      return () => h('div', { ref: lane, id: 'lane' })
    },
  })
  const wrapper = mount(Host, { attachTo: document.body })
  holder.el = document.getElementById('lane')!
  if (options.rect !== false) holder.el.getBoundingClientRect = () => RECT as DOMRect
  return { wrapper, drag: holder.drag!, el: holder.el, moves, ends: () => ends }
}
const pointer = (type: string, clientX = 0, buttons = type === 'pointermove' ? 1 : 0) => window.dispatchEvent(new MouseEvent(type, { clientX, buttons }))
const down = (el: HTMLElement, pointerId?: number) => {
  const event = new MouseEvent('pointerdown') as MouseEvent & { pointerId?: number }
  if (pointerId !== undefined) Object.defineProperty(event, 'pointerId', { value: pointerId })
  Object.defineProperty(event, 'currentTarget', { value: el })
  return event as unknown as PointerEvent
}

describe('useSliderDrag', () => {
  let cleanup: (() => void) | undefined
  afterEach(() => cleanup?.())

  it('valueAt convierte la posición al valor y sin riel da nulo', () => {
    const { wrapper, drag } = setup()
    cleanup = () => wrapper.unmount()
    expect(drag.valueAt(100)).toBe(50)
    expect(drag.valueAt(-50)).toBe(0)
    expect(drag.valueAt(500)).toBe(100)
    wrapper.unmount()
    cleanup = undefined
    const empty = setup({ rect: false })
    cleanup = () => empty.wrapper.unmount()
    empty.el.getBoundingClientRect = () => ({ ...RECT, width: 0 }) as DOMRect
    expect(empty.drag.valueAt(100)).toBeNull()
  })

  it('al empezar captura el puntero en el elemento y al soltar lo libera', () => {
    const { wrapper, drag, el, ends } = setup()
    cleanup = () => wrapper.unmount()
    const set = vi.fn()
    const release = vi.fn()
    Object.assign(el, { setPointerCapture: set, releasePointerCapture: release })
    drag.start(down(el, 7))
    expect(set).toHaveBeenCalledWith(7)
    pointer('pointerup')
    expect(release).toHaveBeenCalledWith(7)
    expect(ends()).toBe(1)
  })

  it('soltar fuera de la pista termina el arrastre y los movimientos posteriores se ignoran', () => {
    const { wrapper, drag, el, moves, ends } = setup()
    cleanup = () => wrapper.unmount()
    drag.start(down(el, 1))
    pointer('pointermove', 100)
    pointer('pointermove', 9999)
    pointer('pointerup', 9999)
    pointer('pointermove', 50)
    expect(moves).toEqual([50, 100])
    expect(ends()).toBe(1)
  })

  it('un movimiento sin botón pulsado significa que se soltó fuera y termina el arrastre una sola vez', () => {
    const { wrapper, drag, el, moves, ends } = setup()
    cleanup = () => wrapper.unmount()
    const release = vi.fn()
    Object.assign(el, { setPointerCapture: vi.fn(), releasePointerCapture: release })
    drag.start(down(el, 2))
    pointer('pointermove', 20)
    pointer('pointermove', 100, 0)
    pointer('pointermove', 150)
    expect(moves).toEqual([10])
    expect(ends()).toBe(1)
    expect(release).toHaveBeenCalledWith(2)
  })

  it('cancelar el puntero también termina', () => {
    const { wrapper, drag, el, moves, ends } = setup()
    cleanup = () => wrapper.unmount()
    drag.start(down(el, 1))
    pointer('pointercancel')
    pointer('pointermove', 50)
    expect(moves).toEqual([])
    expect(ends()).toBe(1)
  })

  it('sin identificador de puntero no captura pero sigue arrastrando', () => {
    const { wrapper, drag, el, moves } = setup()
    cleanup = () => wrapper.unmount()
    const set = vi.fn()
    Object.assign(el, { setPointerCapture: set })
    drag.start(down(el))
    pointer('pointermove', 20)
    expect(set).not.toHaveBeenCalled()
    expect(moves).toEqual([10])
  })

  it('sin evento tampoco captura y no truena', () => {
    const { wrapper, drag, moves } = setup()
    cleanup = () => wrapper.unmount()
    expect(() => drag.start()).not.toThrow()
    pointer('pointermove', 40)
    expect(moves).toEqual([20])
  })

  it('si el navegador rechaza la captura el arrastre sigue funcionando', () => {
    const { wrapper, drag, el, moves } = setup()
    cleanup = () => wrapper.unmount()
    Object.assign(el, {
      setPointerCapture: () => {
        throw new Error('NotFoundError')
      },
      releasePointerCapture: vi.fn(),
    })
    drag.start(down(el, 3))
    pointer('pointermove', 20)
    expect(moves).toEqual([10])
    pointer('pointerup')
  })

  it('si liberar la captura falla no truena', () => {
    const { wrapper, drag, el, ends } = setup()
    cleanup = () => wrapper.unmount()
    Object.assign(el, {
      setPointerCapture: vi.fn(),
      releasePointerCapture: () => {
        throw new Error('x')
      },
    })
    drag.start(down(el, 3))
    expect(() => pointer('pointerup')).not.toThrow()
    expect(ends()).toBe(1)
  })

  it('al desmontar se libera la captura y se quitan los escuchas', () => {
    const { wrapper, drag, el, moves, ends } = setup()
    const release = vi.fn()
    Object.assign(el, { setPointerCapture: vi.fn(), releasePointerCapture: release })
    drag.start(down(el, 9))
    wrapper.unmount()
    pointer('pointermove', 50)
    pointer('pointerup')
    expect(release).toHaveBeenCalledWith(9)
    expect(moves).toEqual([])
    expect(ends()).toBe(0)
  })

  it('un movimiento sin riel medible no llama a move', () => {
    const { wrapper, drag, el, moves } = setup()
    cleanup = () => wrapper.unmount()
    el.getBoundingClientRect = () => ({ ...RECT, width: 0 }) as DOMRect
    drag.start(down(el, 1))
    pointer('pointermove', 50)
    expect(moves).toEqual([])
  })
})
