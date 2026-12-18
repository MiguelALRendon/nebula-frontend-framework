import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, openVariant } from './helpers'

test('@density nebuladivider el margen del separador se reduce en compacto', async ({ page }) => {
  const root = await openVariant(page, 'nebuladivider', 'nebuladivider-horizontal-etiqueta')
  const margins: Record<string, number> = {}
  for (const combo of densityCombos()) {
    await applyCombo(page, combo)
    margins[combo.density] = await root.locator('.divider').evaluate((element) => parseFloat(getComputedStyle(element).marginTop))
  }
  expect(margins.compact).toBeGreaterThan(0)
  expect(margins.compact).toBeLessThan(margins.comfortable)
})
