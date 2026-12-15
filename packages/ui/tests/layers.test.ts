import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope, ref, type EffectScope } from 'vue'
import { closeTop, resetLayers, useLayer, type LayerOptions } from '../src/utils/layers'

const scopes: EffectScope[] = []

function layer(options: LayerOptions = {}, initial = false) {
  const open = ref(initial)
  const scope = effectScope()
  scopes.push(scope)
  const api = scope.run(() => useLayer(open, options))!
  return { open, scope, ...api }
}

const above = (offset: number) => `calc(var(--z-layer-base) + ${offset})`

function escape(init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true, ...init })
  document.body.dispatchEvent(event)
  return event
}

const button = (id: string): HTMLButtonElement => document.body.appendChild(Object.assign(document.createElement('button'), { id }))

afterEach(() => {
  scopes.splice(0).forEach((scope) => scope.stop())
  resetLayers()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('useLayer: casos adversos', () => {
  it('cerrar dos veces y abrir y cerrar en el mismo tick no deja capas', () => {
    const escaped = vi.fn()
    const one = layer({ onEscape: escaped })
    one.open.value = true
    one.open.value = false
    one.open.value = false
    one.scope.stop()
    expect(closeTop()).toBe(false)
    expect(escape().defaultPrevented).toBe(false)
    expect(escaped).not.toHaveBeenCalled()
  })

  it('Escape sin capas o consumido por un control interno no cierra nada', () => {
    const escaped = vi.fn()
    expect(escape().defaultPrevented).toBe(false)
    layer({ onEscape: escaped }, true)
    const consumed = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    consumed.preventDefault()
    document.body.dispatchEvent(consumed)
    escape({ key: 'Enter' })
    expect(escaped).not.toHaveBeenCalled()
  })

  it('una capa que se vuelve a abrir sin haberse cerrado no se duplica', () => {
    const one = layer({}, true)
    one.open.value = true
    expect(one.zIndex()).toBe(above(0))
  })

  it('tras reiniciar la pila, cerrar o desmontar una capa anterior no falla', () => {
    const one = layer({ onEscape: vi.fn() }, true)
    resetLayers()
    one.open.value = false
    expect(closeTop()).toBe(false)
  })
})

describe('useLayer: orden', () => {
  it('cada apertura queda encima y conserva su posición tras cerrar', () => {
    const [a, b, c] = [layer(), layer(), layer()]
    for (const each of [a, b, c]) each.open.value = true
    expect([a.zIndex(), b.zIndex(1), c.zIndex()]).toEqual([above(0), above(11), above(20)])
    b.open.value = false
    expect(b.zIndex(1)).toBe(above(11))
    b.open.value = true
    expect(b.zIndex()).toBe(above(30))
  })

  it('una capa abierta al montar ya está en la pila', () => {
    expect(layer({}, true).zIndex()).toBe(above(0))
    expect(layer({}, true).zIndex()).toBe(above(10))
  })

  it('cerrar la de en medio no rompe el orden de las demás', () => {
    const order: string[] = []
    const a = layer({ onEscape: () => order.push('a') }, true)
    const b = layer({ onEscape: () => order.push('b') }, true)
    layer({ onEscape: () => order.push('c') }, true)
    b.open.value = false
    escape()
    expect(order).toEqual(['c'])
    expect(a.isTop.value).toBe(false)
  })

  it('las capas sin onEscape se saltan y no quitan la cima', () => {
    const escaped = vi.fn()
    const low = layer({ onEscape: escaped }, true)
    const marker = layer({}, true)
    expect(low.isTop.value).toBe(true)
    expect(marker.isTop.value).toBe(true)
    expect(escape().defaultPrevented).toBe(true)
    expect(escaped).toHaveBeenCalledOnce()
    layer({ onEscape: vi.fn() }, true)
    expect(low.isTop.value).toBe(false)
  })

  it('desmontar da de baja la capa y retira la escucha de la última', () => {
    const remove = vi.spyOn(window, 'removeEventListener')
    const one = layer({ onEscape: vi.fn() }, true)
    one.scope.stop()
    expect(closeTop()).toBe(false)
    expect(remove.mock.calls.some(([type]) => type === 'keydown')).toBe(true)
  })
})

describe('useLayer: retorno de foco', () => {
  it('devuelve el foco al elemento que abrió la capa', () => {
    const origin = button('origen')
    origin.focus()
    const one = layer({}, false)
    one.open.value = true
    button('dentro').focus()
    one.open.value = false
    expect(document.activeElement).toBe(origin)
  })

  it('con restoreFocus en falso no mueve el foco', () => {
    button('origen').focus()
    const one = layer({ restoreFocus: false })
    one.open.value = true
    const inside = button('dentro')
    inside.focus()
    one.open.value = false
    expect(document.activeElement).toBe(inside)
  })

  it('un origen que ya no está en el documento no recibe el foco', () => {
    const origin = button('origen')
    origin.focus()
    const one = layer({}, false)
    one.open.value = true
    origin.remove()
    const inside = button('dentro')
    inside.focus()
    one.open.value = false
    expect(document.activeElement).toBe(inside)
  })

  it('cerrar padre e hijo devuelve el foco al disparador original', () => {
    const origin = button('origen')
    origin.focus()
    const parent = layer({ onEscape: vi.fn() })
    parent.open.value = true
    const trigger = button('en-padre')
    trigger.focus()
    const child = layer({ onEscape: vi.fn() })
    child.open.value = true
    const inside = button('en-hijo')
    inside.focus()
    parent.open.value = false
    expect(document.activeElement).toBe(inside)
    child.open.value = false
    expect(document.activeElement).toBe(origin)
  })
})
