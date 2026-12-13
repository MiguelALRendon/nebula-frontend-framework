import { mount, flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { useLiquidIndicator } from '../src/utils/useLiquidIndicator'
import { theme } from '../src/stores/theme'

let resize: (() => void) | undefined
const disconnect = vi.fn()

class FakeObserver {
  constructor(callback: () => void) {
    resize = callback
  }
  observe(): void {}
  disconnect = disconnect
}

const rect = (left: number, width: number) => ({ left, width }) as DOMRect

afterEach(() => {
  theme.motion = 'system'
  vi.unstubAllGlobals()
  disconnect.mockClear()
})

function render(selector = () => '.on') {
  vi.stubGlobal('ResizeObserver', FakeObserver)
  let api!: ReturnType<typeof useLiquidIndicator>
  const container = ref<HTMLElement | null>(null)
  const view = mount(
    defineComponent({
      setup() {
        api = useLiquidIndicator(container, selector)
        return () => h('div', { ref: container, class: 'box' }, [h('span', { class: 'on' })])
      },
    }),
    { attachTo: document.body },
  )
  return { view, api: () => api }
}

describe('useLiquidIndicator', () => {
  it('desplaza el indicador hasta la activa y vuelve a medir al redimensionar', async () => {
    const { view, api } = render()
    view.element.getBoundingClientRect = () => rect(10, 300)
    const target = view.element.querySelector('.on') as HTMLElement
    target.getBoundingClientRect = () => rect(50, 80)
    await flushPromises()
    resize!()
    expect(api().style.value).toEqual({ transform: 'translateX(40px)', width: '80px', opacity: 1 })
    view.unmount()
    expect(disconnect).toHaveBeenCalled()
  })

  it('sin activa queda invisible', async () => {
    const { view, api } = render(() => '.nada')
    await flushPromises()
    expect(api().style.value.opacity).toBe(0)
    view.unmount()
  })

  it('con movimiento reducido no hay transición', async () => {
    const { view, api } = render()
    theme.motion = 'reduce'
    await flushPromises()
    expect(api().style.value.transition).toBe('none')
    expect(api().reduced.value).toBe(true)
    theme.motion = 'full'
    expect(api().style.value.transition).toBeUndefined()
    view.unmount()
  })
})
