import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref, shallowRef } from 'vue'
import { useDrag } from '../src/utils/useDrag'

function header(): HTMLElement {
  const element = document.body.appendChild(document.createElement('header'))
  element.getBoundingClientRect = () => ({ left: 0, top: 0, right: 100, bottom: 40, width: 100, height: 40 }) as DOMRect
  element.appendChild(document.createElement('button'))
  return element
}

function setup(size = { w: 400, h: 300 }) {
  const element = header()
  const handle = shallowRef<HTMLElement | null>(element)
  const target = ref({ x: 10, y: 20 })
  const scope = effectScope()
  const api = scope.run(() => useDrag(handle, target, ref(size)))!
  return { element, handle, target, scope, ...api }
}

const down = (element: Element) => element.dispatchEvent(new PointerEvent('pointerdown', { clientX: 0, clientY: 0, bubbles: true }))
const move = (clientX: number, clientY: number) => window.dispatchEvent(new PointerEvent('pointermove', { clientX, clientY }))
const up = () => window.dispatchEvent(new PointerEvent('pointerup'))

afterEach(() => {
  up()
  document.body.innerHTML = ''
})

describe('useDrag', () => {
  it('arrastra desde el asa y limita la posición a los bordes', () => {
    const { element, target, scope } = setup()
    down(element)
    move(50, 30)
    expect(target.value).toEqual({ x: 60, y: 50 })
    move(5000, 5000)
    expect(target.value).toEqual({ x: 300, y: 260 })
    move(-5000, -5000)
    expect(target.value).toEqual({ x: 0, y: 0 })
    scope.stop()
  })

  it('si el contenedor es menor que el elemento no se mueve del origen', () => {
    const { element, target, scope } = setup({ w: 50, h: 20 })
    down(element)
    move(80, 80)
    expect(target.value).toEqual({ x: 0, y: 0 })
    scope.stop()
  })

  it('un botón del asa no inicia el arrastre y soltar o cancelar lo termina', () => {
    const { element, target, scope } = setup()
    down(element.querySelector('button')!)
    move(40, 40)
    expect(target.value).toEqual({ x: 10, y: 20 })
    for (const end of ['pointerup', 'pointercancel']) {
      down(element)
      window.dispatchEvent(new PointerEvent(end))
      move(40, 40)
    }
    expect(target.value).toEqual({ x: 10, y: 20 })
    scope.stop()
  })

  it('cambiar de asa mueve la escucha y liberar la retira y corta el arrastre', async () => {
    const { element, handle, target, scope } = setup()
    const second = header()
    handle.value = second
    await nextTick()
    down(element)
    move(40, 40)
    expect(target.value).toEqual({ x: 10, y: 20 })
    down(second)
    scope.stop()
    move(40, 40)
    down(second)
    move(60, 60)
    expect(target.value).toEqual({ x: 10, y: 20 })
  })
})

describe('useDrag al soltar', () => {
  const at = (type: string, clientX: number, clientY: number, time: number) => {
    const event = new PointerEvent(type, { clientX, clientY, bubbles: true })
    Object.defineProperty(event, 'timeStamp', { value: time })
    return event
  }

  function track() {
    const element = header()
    const released = vi.fn()
    const scope = effectScope()
    scope.run(() => useDrag(shallowRef(element), ref({ x: 0, y: 0 }), ref({ w: 400, h: 300 }), undefined, released))
    element.dispatchEvent(at('pointerdown', 0, 0, 0))
    return { released, scope }
  }

  it('avisa con la velocidad del último tramo', () => {
    const { released, scope } = track()
    window.dispatchEvent(at('pointermove', 0, 10, 100))
    window.dispatchEvent(at('pointermove', 5, 30, 120))
    window.dispatchEvent(at('pointerup', 10, 40, 130))
    expect(released).toHaveBeenCalledExactlyOnceWith({ x: 10 / 30, y: 1 })
    scope.stop()
  })

  it('sin tiempo transcurrido no divide por cero', () => {
    const { released, scope } = track()
    window.dispatchEvent(at('pointerup', 0, 3, 0))
    expect(released).toHaveBeenCalledExactlyOnceWith({ x: 0, y: 3 })
    scope.stop()
  })

  it('al cancelar avisa sin velocidad y deja de escuchar', () => {
    const { released, scope } = track()
    window.dispatchEvent(new PointerEvent('pointercancel'))
    window.dispatchEvent(new PointerEvent('pointerup'))
    expect(released).toHaveBeenCalledExactlyOnceWith(null)
    scope.stop()
  })
})
