import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope, ref, shallowRef } from 'vue'
import { useDismiss } from '../src/utils/useDismiss'

const element = (tag = 'div'): HTMLElement => document.body.appendChild(document.createElement(tag))
const press = (target: Element) => target.dispatchEvent(new Event('pointerdown', { bubbles: true }))

function setup(top = true) {
  const surface = element()
  const child = surface.appendChild(document.createElement('span'))
  const trigger = element('button')
  const el = shallowRef<HTMLElement | null>(surface)
  const isTop = ref(top)
  const dismissed = vi.fn()
  const scope = effectScope()
  scope.run(() => useDismiss(el, dismissed, { isTop, ignore: shallowRef(trigger) }))
  return { surface, child, trigger, el, isTop, dismissed, scope }
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('useDismiss', () => {
  it('dentro de la superficie o en el disparador no cierra', () => {
    const { surface, child, trigger, dismissed, scope } = setup()
    for (const target of [surface, child, trigger]) press(target)
    expect(dismissed).not.toHaveBeenCalled()
    scope.stop()
  })

  it('fuera cierra solo siendo la capa superior', () => {
    const { isTop, dismissed, scope } = setup(false)
    press(document.body)
    expect(dismissed).not.toHaveBeenCalled()
    isTop.value = true
    press(document.body)
    expect(dismissed).toHaveBeenCalledOnce()
    scope.stop()
  })

  it('sin superficie montada o ya liberado no hace nada', () => {
    const { el, dismissed, scope } = setup()
    el.value = null
    press(document.body)
    scope.stop()
    press(document.body)
    expect(dismissed).not.toHaveBeenCalled()
  })

  it('sin disparador ignorado también cierra fuera', () => {
    const dismissed = vi.fn()
    const scope = effectScope()
    scope.run(() => useDismiss(shallowRef(element()), dismissed, { isTop: ref(true) }))
    press(document.body)
    expect(dismissed).toHaveBeenCalledOnce()
    scope.stop()
  })
})
