import { expect, test } from '@playwright/test'
import { expectFieldRing } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'

const ID = 'campoconestado'

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce' && item.density === 'comfortable')) {
  test(`@a11y NField con exito o error separa el foco del reposo ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-todos`)
    await applyCombo(page, combo)
    const fields = root.locator('.n-field')
    expect(await fields.count()).toBe(3)
    for (let index = 0; index < 3; index += 1) {
      const control = fields.nth(index).locator('.control')
      expect(await control.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe('none')
      await page.keyboard.press('Tab')
      await expectFieldRing(page, control.locator('input, textarea'), control)
    }
  })
}
