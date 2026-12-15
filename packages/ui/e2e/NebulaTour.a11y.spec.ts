import { expect, test } from '@playwright/test'
import { expectContrast, expectDialogClean, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { openTour } from './overlayOpeners'

for (const combo of buildMatrix()) {
  test(`@a11y nebulatour ${combo.id} sin violaciones axe y con contraste suficiente`, async ({ page }) => {
    const globe = await openTour(page, 'intermedio')
    await applyCombo(page, combo)
    await expectDialogClean(page, globe)
    await expectContrast(page, globe.locator('h3'), 'texto', 1)
    await expectContrast(page, globe.locator('p'), 'texto', 1)
    await expectContrast(page, globe.locator('.nebula-tour-count'), 'texto', 1)
    await expectContrast(page, globe.locator('.nebula-tour-foot .n-icon'), 'icono', 3)
    await expect(globe.locator('.nebula-tour-count')).toHaveCSS('font-variant-numeric', 'tabular-nums')
    if (combo.motion === 'reduce') await expectNoTransitions(globe)
  })
}

test('@a11y nebulatour los botones se alcanzan con teclado y se ve el foco', async ({ page }) => {
  const globe = await openTour(page, 'intermedio')
  await expect(globe).toBeFocused()
  await page.keyboard.press('Tab')
  await expectFocusRing(page, globe.getByRole('button', { name: 'Omitir' }))
})
