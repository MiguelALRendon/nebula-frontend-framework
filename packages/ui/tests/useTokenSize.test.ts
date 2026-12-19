import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { readTokenPx, useTokenSize } from '../src/utils/useTokenSize'

enableAutoUnmount(afterEach)
afterEach(() => {
  document.documentElement.removeAttribute('style')
  document.documentElement.removeAttribute('data-density')
})

const probe = (name: string, fallback: number) =>
  defineComponent({
    setup() {
      const size = useTokenSize(name, fallback)
      return () => h('span', String(size.value))
    },
  })

describe('readTokenPx', () => {
  it.each(['', 'abc', '0px', '-4px', 'NaN'])('un token con valor %j usa el valor de respaldo', (value) => {
    document.documentElement.style.setProperty('--probe', value)
    expect(readTokenPx('--probe', 77)).toBe(77)
  })

  it('un token ausente usa el valor de respaldo', () => {
    expect(readTokenPx('--no-existe', 12)).toBe(12)
  })

  it('lee el valor en píxeles del documento', () => {
    document.documentElement.style.setProperty('--probe', '150px')
    expect(readTokenPx('--probe', 77)).toBe(150)
  })
})

describe('useTokenSize', () => {
  it('parte del respaldo, lee el token al montar y sigue el cambio de densidad', async () => {
    document.documentElement.style.setProperty('--probe', '220px')
    const w = mount(probe('--probe', 99))
    await nextTick()
    expect(w.text()).toBe('220')
    document.documentElement.style.setProperty('--probe', '170px')
    document.documentElement.dataset.density = 'compact'
    await new Promise((resolve) => setTimeout(resolve, 0))
    await nextTick()
    expect(w.text()).toBe('170')
  })

  it('al desmontar deja de observar el documento', () => {
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect')
    mount(probe('--probe', 5)).unmount()
    expect(disconnect).toHaveBeenCalled()
    disconnect.mockRestore()
  })
})
