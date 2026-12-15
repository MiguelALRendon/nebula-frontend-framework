import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'
import { openWindows } from './overlayOpeners'
import { VARIANTS } from './variants'

const NARROW_WIDTH = 320

for (const variant of VARIANTS.NebulaWindowManager) {
  test(`@browsers nebulawindowmanager-${variant} abre sin errores y cabe en ${NARROW_WIDTH}px`, async ({ page }) => {
    const errors = collectErrors(page)
    await page.setViewportSize({ width: NARROW_WIDTH, height: 640 })
    await openWindows(page, variant)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(NARROW_WIDTH)
    for (const box of await page.locator('.win').evaluateAll((windows) => windows.map((win) => win.getBoundingClientRect().toJSON()))) {
      expect(box.left).toBeGreaterThanOrEqual(0)
      expect(box.right).toBeLessThanOrEqual(NARROW_WIDTH + 1)
    }
    expect(errors).toEqual([])
  })
}
