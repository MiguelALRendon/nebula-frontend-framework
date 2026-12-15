import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'
import { openTour } from './overlayOpeners'
import { VARIANTS } from './variants'

const NARROW_WIDTH = 320

for (const variant of VARIANTS.NebulaTour) {
  test(`@browsers nebulatour-${variant} abre sin errores y cabe en ${NARROW_WIDTH}px`, async ({ page }) => {
    const errors = collectErrors(page)
    await page.setViewportSize({ width: NARROW_WIDTH, height: 640 })
    const globe = await openTour(page, variant)
    const box = (await globe.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(NARROW_WIDTH + 1)
    expect(await globe.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0)
    expect(errors).toEqual([])
  })
}
