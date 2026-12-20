import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { expectContrast } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { expectRingOver } from './planningSupport'
import { openLines as open } from './tablesSupport'
import { VARIANTS } from './variants'

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

for (const variant of VARIANTS.NebulaEditableLineGrid) {
  for (const combo of buildMatrix()) {
    test(`@a11y nebulaeditablelinegrid-${variant} ${combo.id} sin violaciones axe y con contraste`, async ({ page }) => {
      if (variant === 'muchas') test.slow()
      const root = await open(page, variant)
      await applyCombo(page, combo)
      const results = await new AxeBuilder({ page }).include('[data-testid="story-root"]').withTags(AXE_TAGS).analyze()
      expect(results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`)).toEqual([])
      if (variant === 'vacio') return
      await expectContrast(page, root.locator('.head [role="columnheader"]').first(), 'texto', 1)
      if (variant === 'con-datos') await expectContrast(page, root.locator('.actions svg').first(), 'icono', 1)
    })
  }
}

for (const combo of buildMatrix().filter((item) => item.density === 'comfortable' && item.motion === 'normal')) {
  test(`@a11y nebulaeditablelinegrid anillo de foco de la celda y del control en edición ${combo.id}`, async ({ page }) => {
    const root = await open(page, 'con-datos')
    await applyCombo(page, combo)
    const surface = root.locator('.n-lg')
    const cell = root.locator('[data-cell="0-0"]')
    await cell.focus()
    await expectRingOver(cell, surface)
    await page.keyboard.press('Enter')
    await expect(root.locator('[data-cell="0-0"] input')).toBeFocused()
    await page.keyboard.press('Escape')
    await page.keyboard.press('Tab')
    await expect(root.getByRole('button', { name: 'Agregar renglón' })).toBeFocused()
  })
}

test('@a11y nebulaeditablelinegrid el error de una celda obligatoria se anuncia con aria-invalid y texto', async ({ page }) => {
  const root = await open(page, 'errores')
  const cell = root.locator('[data-cell="0-0"]')
  await expect(cell).toHaveAttribute('aria-invalid', 'true')
  await expect(cell).toContainText('Este campo es obligatorio')
  await cell.click()
  await expect(root.locator('[data-cell="0-0"] input')).toHaveAttribute('aria-invalid', 'true')
})

test('@a11y nebulaeditablelinegrid los editores en navegación son inertes y solo hay un tabulador', async ({ page }) => {
  const root = await open(page, 'con-datos')
  await expect(root.locator('.editor[inert]')).toHaveCount(3 * 4)
  await expect(root.locator('.n-lg [tabindex="0"]')).toHaveCount(1)
  await expect(root.getByRole('grid', { name: 'Líneas de la factura' })).toBeVisible()
})
