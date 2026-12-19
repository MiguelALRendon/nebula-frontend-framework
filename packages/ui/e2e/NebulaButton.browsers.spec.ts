import { expect, test } from '@playwright/test'
import { collectErrors, densityCombos, MIN_TOUCH_PX, MOBILE_WIDTH, openVariant } from './helpers'
import { applyCombo } from './matrix'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaButton
const EXPECTED_BUTTONS = 10

for (const estado of ESTADOS) {
  test(`@browsers nebulabutton-${estado} sin errores de consola`, async ({ page }) => {
    const errors = collectErrors(page)
    await openVariant(page, 'nebulabutton', `nebulabutton-${estado}`)
    await expect(page.locator('.btn')).toHaveCount(EXPECTED_BUTTONS)
    expect(errors).toEqual([])
  })

  for (const combo of densityCombos()) {
    test(`@browsers nebulabutton-${estado} altura minima ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
      await openVariant(page, 'nebulabutton', `nebulabutton-${estado}`)
      await applyCombo(page, combo)
      const buttons = page.locator('.btn')
      await expect(buttons).toHaveCount(EXPECTED_BUTTONS)
      const heights = await buttons.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().height))
      expect(heights).toHaveLength(EXPECTED_BUTTONS)
      for (const height of heights) expect(height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
    })
  }
}

test(`@browsers nebulabutton-reposo cabe en ${MOBILE_WIDTH}px sin desbordar`, async ({ page }) => {
  await page.setViewportSize({ width: MOBILE_WIDTH, height: 640 })
  await openVariant(page, 'nebulabutton', 'nebulabutton-reposo')
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(0)
  const boxes = await page.locator('.btn').evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().right))
  for (const right of boxes) expect(right).toBeLessThanOrEqual(MOBILE_WIDTH + 1)
})
