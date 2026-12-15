import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, shallowRef } from 'vue'
import { useFloating, type FloatingPlacement } from '../src/utils/useFloating'

interface Box {
  left: number
  top: number
  width?: number
  height?: number
}

function anchorAt({ left, top, width = 100, height = 40 }: Box): HTMLElement {
  const element = document.createElement('button')
  element.getBoundingClientRect = () => ({ left, top, width, height, right: left + width, bottom: top + height }) as DOMRect
  return element
}

function surface(width = 200, height = 120): HTMLElement {
  const element = document.createElement('div')
  Object.defineProperty(element, 'offsetWidth', { value: width })
  Object.defineProperty(element, 'offsetHeight', { value: height })
  return element
}

function float(box: Box, placement: FloatingPlacement, offset?: number) {
  vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1000)
  vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(800)
  const anchor = shallowRef<HTMLElement | null>(anchorAt(box))
  const floating = shallowRef<HTMLElement | null>(surface())
  const scope = effectScope()
  const api = scope.run(() => useFloating(anchor, floating, { placement, offset }))!
  return { ...api, anchor, floating, scope, at: () => [api.x.value, api.y.value, api.placement.value] }
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useFloating', () => {
  it.each([
    ['bottom', { left: 400, top: 300 }, [350, 348, 'bottom']],
    ['top', { left: 400, top: 300 }, [350, 172, 'top']],
    ['left', { left: 400, top: 300 }, [192, 260, 'left']],
    ['right', { left: 400, top: 300 }, [508, 260, 'right']],
  ] as const)('%s se centra junto al ancla con su separación', async (placement, box, expected) => {
    const view = float(box, placement, 8)
    await nextTick()
    expect(view.at()).toEqual(expected)
    view.scope.stop()
  })

  it.each([
    ['bottom', { left: 400, top: 740 }, 'top'],
    ['top', { left: 400, top: 10 }, 'bottom'],
    ['left', { left: 20, top: 300 }, 'right'],
    ['right', { left: 880, top: 300 }, 'left'],
  ] as const)('%s sin sitio voltea al lado opuesto', async (placement, box, flipped) => {
    const view = float(box, placement)
    await nextTick()
    expect(view.placement.value).toBe(flipped)
    view.scope.stop()
  })

  it('si el opuesto tampoco ofrece más sitio no voltea y queda dentro de la ventana', async () => {
    const view = float({ left: 0, top: 40, height: 720 }, 'bottom')
    await nextTick()
    expect(view.at()).toEqual([12, 668, 'bottom'])
    view.scope.stop()
  })

  it.each([
    ['izquierdo y superior', { left: 0, top: -60, width: 40 }, 'right', [52, 12, 'right']],
    ['derecho e inferior', { left: 960, top: 780, width: 40 }, 'left', [748, 668, 'left']],
  ] as const)('en el borde %s deja el margen de los menús', async (_edge, box, placement, expected) => {
    const view = float(box, placement, 12)
    await nextTick()
    expect(view.at()).toEqual(expected)
    view.scope.stop()
  })

  it('voltea cuando solo cabría comiéndose el margen', async () => {
    const view = float({ left: 400, top: 635 }, 'bottom')
    await nextTick()
    expect(view.at()).toEqual([350, 515, 'top'])
    view.scope.stop()
  })

  it('recalcula al desplazar o redimensionar y deja de hacerlo al liberarse', async () => {
    const view = float({ left: 400, top: 300 }, 'bottom')
    await nextTick()
    view.anchor.value!.getBoundingClientRect = anchorAt({ left: 100, top: 100 }).getBoundingClientRect
    window.dispatchEvent(new Event('scroll'))
    expect(view.at()).toEqual([50, 140, 'bottom'])
    view.anchor.value!.getBoundingClientRect = anchorAt({ left: 200, top: 100 }).getBoundingClientRect
    window.dispatchEvent(new Event('resize'))
    expect(view.x.value).toBe(150)
    view.scope.stop()
    view.anchor.value!.getBoundingClientRect = anchorAt({ left: 300, top: 100 }).getBoundingClientRect
    window.dispatchEvent(new Event('resize'))
    expect(view.x.value).toBe(150)
  })

  it('sin ancla o sin superficie no calcula', async () => {
    const view = float({ left: 400, top: 300 }, 'bottom')
    await nextTick()
    view.floating.value = null
    await nextTick()
    view.anchor.value = null
    view.update()
    expect(view.at()).toEqual([350, 340, 'bottom'])
    view.scope.stop()
  })
})
