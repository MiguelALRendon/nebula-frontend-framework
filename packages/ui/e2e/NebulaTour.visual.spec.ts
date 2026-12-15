import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'
import { openTour } from './overlayOpeners'
import { applyCombo, buildMatrix } from './matrix'
import { VARIANTS } from './variants'

const MOBILE = { width: 390, height: 844 }

for (const combo of buildMatrix()) {
  for (const estado of VARIANTS.NebulaTour) {
    test(`@visual nebulatour-${estado} ${combo.id}`, async ({ page }) => {
      if (estado === 'cerrado') await openVariant(page, 'nebulatour', 'nebulatour-cerrado')
      else await openTour(page, estado)
      await applyCombo(page, combo)
      await expect(page).toHaveScreenshot(`nebulatour-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }

  for (const estado of ['primero', 'grande']) {
    test(`@visual nebulatour-movil-${estado} ${combo.id}`, async ({ page }) => {
      await page.setViewportSize(MOBILE)
      await openTour(page, estado)
      await applyCombo(page, combo)
      await expect(page).toHaveScreenshot(`nebulatour-movil-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }

  test(`@visual nebulatour-emergente ${combo.id}`, async ({ page }) => {
    const globe = await openTour(page, 'grande')
    await applyCombo(page, combo)
    await page.locator('.story-root').evaluate((element) => (element.style.width = '420px'))
    await page.setViewportSize({ width: 1280, height: 719 })
    await expect(globe).toHaveClass(/is-popup/)
    await expect(page).toHaveScreenshot(`nebulatour-emergente-${combo.id}.png`, { animations: 'disabled' })
  })
}
