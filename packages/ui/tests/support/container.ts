import { flushPromises } from '@vue/test-utils'
import { vi } from 'vitest'

export function onMobile(mobile: boolean): void {
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: mobile, addEventListener: () => undefined, removeEventListener: () => undefined } as never)
}

export function sizedContainer(selector: string, width: number, height: number) {
  const size = { width, height }
  const observers: (() => void)[] = []
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        observers.push(callback)
      }
      observe(): void {}
      disconnect(): void {}
    },
  )
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (this: HTMLElement) {
    return this.matches(selector) ? size.width : 0
  })
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function (this: HTMLElement) {
    return this.matches(selector) ? size.height : 0
  })
  return async (nextWidth: number, nextHeight = size.height): Promise<void> => {
    Object.assign(size, { width: nextWidth, height: nextHeight })
    observers.forEach((notify) => notify())
    await flushPromises()
  }
}
