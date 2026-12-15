import { expect, test } from '@playwright/test'
import { collectErrors, openVariant, settled } from './helpers'
import { VARIANTS } from './variants'

const NARROW_WIDTH = 320

for (const variant of VARIANTS.NebulaContextMenu) {
  test(`@browsers nebulacontextmenu-${variant} sin errores y cabe en ${NARROW_WIDTH}px`, async ({ page }) => {
    const errors = collectErrors(page)
    await page.setViewportSize({ width: NARROW_WIDTH, height: 640 })
    const root = await openVariant(page, 'nebulacontextmenu', `nebulacontextmenu-${variant}`)
    await root.locator('.area').click({ button: 'right' })
    if (variant !== 'deshabilitado') {
      const menu = page.getByRole('menu')
      await settled(menu)
      const box = (await menu.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(NARROW_WIDTH + 1)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
    expect(errors).toEqual([])
  })
}
