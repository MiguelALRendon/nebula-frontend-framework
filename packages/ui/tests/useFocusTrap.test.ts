import { afterEach, describe, expect, it } from 'vitest'
import { effectScope, nextTick, ref, shallowRef, type EffectScope } from 'vue'
import { useFocusTrap, type FocusTrapOptions } from '../src/utils/useFocusTrap'

const scopes: EffectScope[] = []

function box(html: string): HTMLElement {
  const element = document.body.appendChild(document.createElement('div'))
  element.innerHTML = html
  return element
}

async function trap(element: HTMLElement, options: FocusTrapOptions = {}, top = true) {
  const container = shallowRef<HTMLElement | null>(null)
  const active = ref(true)
  const isTop = ref(top)
  const scope = effectScope()
  scopes.push(scope)
  scope.run(() => useFocusTrap(container, active, isTop, options))
  container.value = element
  await nextTick()
  return { active, isTop, scope }
}

function tab(shiftKey = false): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true })
  ;(document.activeElement ?? document.body).dispatchEvent(event)
  return event
}

const id = () => document.activeElement?.id

afterEach(() => {
  scopes.splice(0).forEach((scope) => scope.stop())
  document.body.innerHTML = ''
})

describe('useFocusTrap', () => {
  it('un contenedor sin enfocables toma el foco él mismo y el Tab no lanza', async () => {
    const element = box('<p>texto</p>')
    await trap(element)
    expect(element.getAttribute('tabindex')).toBe('-1')
    expect(document.activeElement).toBe(element)
    expect(tab().defaultPrevented).toBe(false)
  })

  it('al activarse enfoca el primero y cicla en los dos sentidos sin contar ocultos', async () => {
    await trap(box('<div hidden><button id="oculto">x</button></div><button id="uno">1</button><button id="dos">2</button>'))
    expect(id()).toBe('uno')
    expect(tab(true).defaultPrevented).toBe(true)
    expect(id()).toBe('dos')
    expect(tab().defaultPrevented).toBe(true)
    expect(id()).toBe('uno')
  })

  it('no roba el foco si no es la capa superior ni si ya lo tiene dentro', async () => {
    await trap(box('<button id="uno">1</button>'), {}, false)
    expect(document.activeElement).toBe(document.body)
    expect(tab().defaultPrevented).toBe(false)
    const element = box('<button id="a">a</button><button id="b">b</button>')
    document.getElementById('b')!.focus()
    await trap(element)
    expect(id()).toBe('b')
  })

  it('con el foco perdido lo trae al contenedor solo si es la capa superior', async () => {
    const opener = document.body.appendChild(Object.assign(document.createElement('button'), { id: 'origen' }))
    await trap(box('<button id="uno">1</button><button id="dos">2</button>'), { autoFocus: false, opener: () => opener })
    expect(document.activeElement).toBe(document.body)
    expect(tab(true).defaultPrevented).toBe(true)
    expect(id()).toBe('dos')
    opener.focus()
    expect(tab().defaultPrevented).toBe(true)
    expect(id()).toBe('uno')
    const other = document.body.appendChild(Object.assign(document.createElement('button'), { id: 'otro' }))
    other.focus()
    expect(tab().defaultPrevented).toBe(false)
  })

  it('ignora teclas consumidas y deja de actuar al desactivarse', async () => {
    const { active } = await trap(box('<button id="uno">1</button>'))
    const consumed = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    consumed.preventDefault()
    document.getElementById('uno')!.dispatchEvent(consumed)
    active.value = false
    expect(tab().defaultPrevented).toBe(false)
  })

  it('un control con display:none no es parada: Tab desde el último visible cicla sin escapar', async () => {
    await trap(box('<button id="uno">1</button><button id="dos">2</button><button id="oculto" style="display:none">x</button>'))
    document.getElementById('dos')!.focus()
    expect(tab().defaultPrevented).toBe(true)
    expect(id()).toBe('uno')
    expect(tab(true).defaultPrevented).toBe(true)
    expect(id()).toBe('dos')
  })

  it('un control dentro de un ancestro con display:none ni visibility:hidden cuenta como parada', async () => {
    await trap(box('<div style="display:none"><button id="a">a</button></div><button id="b" style="visibility:hidden">b</button><button id="c">c</button>'))
    expect(id()).toBe('c')
  })
})
