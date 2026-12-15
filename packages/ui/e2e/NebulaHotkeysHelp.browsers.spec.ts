import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'
import { openHotkeys } from './overlayOpeners'
import { VARIANTS } from './variants'

const NARROW_WIDTH = 320

for (const variant of VARIANTS.NebulaHotkeysHelp) {
  test(`@browsers nebulahotkeyshelp-${variant} abre sin errores y cabe en ${NARROW_WIDTH}px`, async ({ page }) => {
    const errors = collectErrors(page)
    await page.setViewportSize({ width: NARROW_WIDTH, height: 640 })
    const help = await openHotkeys(page, variant)
    const box = (await help.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(NARROW_WIDTH + 1)
    expect(await help.locator('.hotkeys').evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0)
    expect(errors).toEqual([])
  })
}
