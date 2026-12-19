import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { useToday } from '../src/utils/useToday'

const Probe = defineComponent({
  setup() {
    const today = useToday()
    return () => h('span', today.value)
  },
})

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

describe('useToday', () => {
  it('cambia de dia a medianoche sin recargar', async () => {
    vi.setSystemTime(new Date(2026, 11, 18, 23, 59, 30))
    const view = mount(Probe)
    expect(view.text()).toBe('2026-12-18')
    await vi.advanceTimersByTimeAsync(31_000)
    expect(view.text()).toBe('2026-12-19')
    view.unmount()
  })

  it('se refresca al volver a ser visible la pagina', async () => {
    vi.setSystemTime(new Date(2026, 11, 18, 10))
    const view = mount(Probe)
    vi.setSystemTime(new Date(2026, 11, 20, 10))
    document.dispatchEvent(new Event('visibilitychange'))
    await view.vm.$nextTick()
    expect(view.text()).toBe('2026-12-20')
    view.unmount()
  })

  it('al desmontar no deja temporizadores ni escuchas', () => {
    vi.setSystemTime(new Date(2026, 11, 18, 10))
    const view = mount(Probe)
    view.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
