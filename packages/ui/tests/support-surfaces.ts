import { flushPromises } from '@vue/test-utils'
import { vi } from 'vitest'

const realMatchMedia = window.matchMedia
let resizes: ((entries: unknown[]) => void)[] = []

export function fakeSurfaces(mobile = false): void {
  resizes = []
  window.matchMedia = ((media: string) => ({ media, matches: mobile, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: (entries: unknown[]) => void) {
        resizes.push(callback)
      }
      observe() {}
      disconnect() {}
    },
  )
}

export async function resizeTo(width: number): Promise<void> {
  await flushPromises()
  resizes.forEach((callback) => callback([{ contentRect: { width } }]))
  await flushPromises()
}

export function restoreSurfaces(): void {
  window.matchMedia = realMatchMedia
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
}
