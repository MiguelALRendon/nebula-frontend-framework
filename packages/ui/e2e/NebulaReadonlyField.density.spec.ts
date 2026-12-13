import { expect, test } from '@playwright/test'
import { densityShrinksSuite } from './suites'
import { applyCombo, densityCombos, openVariant } from './helpers'

densityShrinksSuite({ storyId: 'nebulareadonlyfield', variants: ['texto'] }, 'texto', '.n-readonly')

for (const combo of densityCombos()) {
  test(`@density nebulareadonlyfield el importe usa cifras tabulares a la derecha en ${combo.density}`, async ({ page }) => {
    const root = await openVariant(page, 'nebulareadonlyfield', 'nebulareadonlyfield-importe')
    await applyCombo(page, combo)
    const value = root.locator('dd')
    await expect(value).toHaveText('1,234.5')
    await expect(value).toHaveCSS('font-variant-numeric', 'tabular-nums')
    await expect(value).toHaveCSS('text-align', 'right')
  })

  test(`@density nebulareadonlyfield no tiene elementos interactivos en ${combo.density}`, async ({ page }) => {
    const root = await openVariant(page, 'nebulareadonlyfield', 'nebulareadonlyfield-texto')
    await applyCombo(page, combo)
    await expect(root.locator('a, button, input, select, textarea, [tabindex]')).toHaveCount(0)
  })
}
