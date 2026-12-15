import { expect, test } from '@playwright/test'
import { openWindows } from './overlayOpeners'
import { applyCombo, buildMatrix } from './matrix'
import { VARIANTS } from './variants'

const MOBILE = { width: 390, height: 844 }

for (const combo of buildMatrix()) {
  for (const estado of VARIANTS.NebulaWindowManager) {
    test(`@visual nebulawindowmanager-${estado} ${combo.id}`, async ({ page }) => {
      await openWindows(page, estado)
      await applyCombo(page, combo)
      await expect(page).toHaveScreenshot(`nebulawindowmanager-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }

  test(`@visual nebulawindowmanager-movil ${combo.id}`, async ({ page }) => {
    await page.setViewportSize(MOBILE)
    await openWindows(page, 'una')
    await applyCombo(page, combo)
    await expect(page).toHaveScreenshot(`nebulawindowmanager-movil-${combo.id}.png`, { animations: 'disabled' })
  })

  test(`@visual nebulawindowmanager-emergente ${combo.id}`, async ({ page }) => {
    await openWindows(page, 'una')
    await applyCombo(page, combo)
    await page.locator('.area').evaluate((element) => (element.style.width = '400px'))
    await expect(page.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
    await expect(page).toHaveScreenshot(`nebulawindowmanager-emergente-${combo.id}.png`, { animations: 'disabled' })
  })
}
