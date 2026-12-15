import { expect, test } from '@playwright/test'
import { expectContrast, expectDialogClean, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { openSheet } from './overlayOpeners'
import { VARIANTS } from './variants'

const MOBILE = { width: 390, height: 844 }

for (const variant of VARIANTS.NebulaBottomSheet) {
  for (const combo of buildMatrix()) {
    test(`@a11y nebulabottomsheet-${variant} ${combo.id} sin violaciones axe y con contraste suficiente`, async ({ page }) => {
      await page.setViewportSize(MOBILE)
      const sheet = await openSheet(page, variant)
      await applyCombo(page, combo)
      await sheet.evaluate((element) => element.setAttribute('id', 'hoja-auditada'))
      await expectDialogClean(page, sheet)
      await expectContrast(page, sheet.locator('h3'), 'texto', 1)
      await expectContrast(page, sheet.locator('.sheet-body p'), 'texto', 1)
      await expectContrast(page, sheet.locator('.sheet-handle .n-icon'), 'icono', 1)
      await expectContrast(page, sheet.locator('.sheet-close .n-icon'), 'icono', 1)
      if (combo.motion === 'reduce') await expectNoTransitions(sheet)
    })
  }
}

test('@a11y nebulabottomsheet el foco entra, no sale con Tab, se ve y Escape lo devuelve', async ({ page }) => {
  await page.setViewportSize(MOBILE)
  const sheet = await openSheet(page, 'cerrado')
  const inside = () => sheet.evaluate((element) => element.contains(document.activeElement))
  await expect.poll(inside).toBe(true)
  for (let step = 0; step < 5; step += 1) {
    await page.keyboard.press('Tab')
    expect(await inside()).toBe(true)
  }
  const close = sheet.getByRole('button', { name: 'Cerrar hoja' })
  await close.focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Shift+Tab')
  await expectFocusRing(page, close)
  await page.keyboard.press('Escape')
  await expect(sheet).toHaveCount(0)
  await expect(page.getByTestId('story-root').getByRole('button', { name: 'Abrir' })).toBeFocused()
})
