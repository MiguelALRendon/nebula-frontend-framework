import { expect, test, type Locator } from '@playwright/test'
import { densityShrinksSuite } from './suites'
import { applyCombo, densityCombos, MIN_TOUCH_PX, MOBILE_WIDTH, openVariant, sizesOf } from './helpers'

const ID = 'nebulaform'
const TARGETS = 'input, textarea, button:not([hidden]), a'

densityShrinksSuite({ storyId: ID, variants: ['simple'] }, 'simple', '.n-form')

const columnsOf = async (fields: Locator): Promise<number> =>
  new Set(await fields.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().x))).size

for (const combo of densityCombos()) {
  for (const [width, columns] of [
    [1280, 3],
    [MOBILE_WIDTH, 1],
  ] as const) {
    test(`@density ${ID} a ${width}px usa ${columns} columnas y objetivos de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 720 })
      const root = await openVariant(page, ID, `${ID}-errores`)
      await applyCombo(page, combo)
      await expect.poll(() => columnsOf(root.locator('.n-form-section').nth(1).locator('.ff'))).toBe(columns)
      const sizes = await sizesOf(root.locator(TARGETS))
      expect(sizes).toHaveLength(8)
      for (const size of sizes) {
        expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
        expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
      }
    })
  }

  test(`@density ${ID} el campo numerico usa cifras tabulares a la derecha en ${combo.density}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-simple`)
    await applyCombo(page, combo)
    const input = root.locator('input[type="number"]')
    await expect(input).toHaveCSS('font-variant-numeric', 'tabular-nums')
    await expect(input).toHaveCSS('text-align', 'right')
    await expect(root.locator('input[type="text"]')).not.toHaveCSS('text-align', 'right')
  })
}
