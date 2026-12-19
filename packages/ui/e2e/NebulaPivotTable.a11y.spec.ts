import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { expectContrast } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { openPivot as open } from './tablesSupport'
import { VARIANTS } from './variants'

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

for (const variant of VARIANTS.NebulaPivotTable) {
  for (const combo of buildMatrix()) {
    test(`@a11y nebulapivottable-${variant} ${combo.id} sin violaciones axe y con contraste`, async ({ page }) => {
      const root = await open(page, variant)
      await applyCombo(page, combo)
      const results = await new AxeBuilder({ page }).include('[data-testid="story-root"]').withTags(AXE_TAGS).analyze()
      expect(results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`)).toEqual([])
      if (variant === 'vacio') return
      await expectContrast(page, root.locator('thead th').first(), 'texto', 1)
      if (variant === 'extremo') return
      await expectContrast(page, root.locator('tbody td.n-num').first(), 'texto', 1)
      await expectContrast(page, root.locator('tfoot td').first(), 'texto', 1)
    })
  }
}

test('@a11y nebulapivottable es una tabla con nombre, cabeceras de columna y fila de totales', async ({ page }) => {
  const root = await open(page, 'suma')
  await expect(root.getByRole('table', { name: 'Ventas por región' })).toBeVisible()
  await expect(root.locator('thead th[scope="col"]').first()).toBeVisible()
  await expect(root.locator('tfoot th[scope="row"]')).toHaveText(/Total/)
})
