import { expect, type Locator, type Page } from '@playwright/test'
import { openVariant } from './helpers'

export const VIEWER = 'nebuladocumentviewer'

export async function openViewer(page: Page, variant: string, state: 'ready' | 'loading' | 'error' = 'ready'): Promise<Locator> {
  const root = await openVariant(page, VIEWER, `${VIEWER}-${variant}`)
  await expect(root.locator('.viewer')).toHaveAttribute('data-state', state, { timeout: 20_000 })
  return root
}

export async function waitForPaint(page: Page): Promise<void> {
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const canvas = document.querySelector<HTMLCanvasElement>('[data-testid="story-root"] canvas.page')
          const context = canvas?.getContext('2d')
          if (!canvas || !context || canvas.width === 0) return false
          const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
          for (let index = 0; index < pixels.length; index += 4) if (pixels[index] < 128) return true
          return false
        }),
      { timeout: 20_000 },
    )
    .toBe(true)
}
