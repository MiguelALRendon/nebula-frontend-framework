import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, settled } from './helpers'
import { dragHandle, openSheet } from './overlayOpeners'
import { VARIANTS } from './variants'

const MOBILE = { width: 390, height: 844 }

for (const estado of VARIANTS.NebulaBottomSheet) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulabottomsheet-${estado} ${combo.id}`, async ({ page }) => {
      await page.setViewportSize(MOBILE)
      await openVariant(page, 'nebulabottomsheet', `nebulabottomsheet-${estado}`)
      await applyCombo(page, combo)
      if (estado !== 'cerrado') await settled(page.getByRole('dialog'))
      await expect(page).toHaveScreenshot(`nebulabottomsheet-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}

for (const combo of buildMatrix()) {
  test(`@visual nebulabottomsheet-arrastre ${combo.id}`, async ({ page }) => {
    await page.setViewportSize(MOBILE)
    const sheet = await openSheet(page, 'abierto')
    await applyCombo(page, combo)
    await dragHandle(page, sheet, 0.2)
    await expect(page).toHaveScreenshot(`nebulabottomsheet-arrastre-${combo.id}.png`, { animations: 'disabled' })
  })

  test(`@visual nebulabottomsheet-panel ${combo.id}`, async ({ page }) => {
    await openSheet(page, 'con-pie')
    await applyCombo(page, combo)
    await expect(page).toHaveScreenshot(`nebulabottomsheet-panel-${combo.id}.png`, { animations: 'disabled' })
  })
}
