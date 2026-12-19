import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { expectContrast, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { openVirtual as open } from './tablesSupport'
import { expectRingOver } from './planningSupport'
import { VARIANTS } from './variants'

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

for (const variant of VARIANTS.NebulaVirtualTable) {
  for (const combo of buildMatrix()) {
    test(`@a11y nebulavirtualtable-${variant} ${combo.id} sin violaciones axe y con contraste`, async ({ page }) => {
      const root = await open(page, variant)
      await applyCombo(page, combo)
      const results = await new AxeBuilder({ page }).include('[data-testid="story-root"]').withTags(AXE_TAGS).analyze()
      expect(results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`)).toEqual([])
      if (variant === 'vacio') return
      await expectContrast(page, root.locator('.head .label').first(), 'texto', 1)
      await expectContrast(page, root.locator('.item [role="gridcell"]').first(), 'texto', 1)
      if (variant !== 'extremo') await expectContrast(page, root.locator('.sort svg'), 'icono', 3)
      if (combo.motion === 'reduce') await expectNoTransitions(root.locator('.sort').first())
    })
  }
}

for (const combo of buildMatrix().filter((item) => item.density === 'comfortable' && item.motion === 'normal')) {
  test(`@a11y nebulavirtualtable anillo de foco de la celda y del encabezado ${combo.id}`, async ({ page }) => {
    const root = await open(page, 'diez-mil')
    await applyCombo(page, combo)
    const surface = root.locator('.n-vt')
    const header = root.locator('[data-cell="0-0"]')
    await header.focus()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Tab')
    await expectRingOver(header, surface)
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowRight')
    await expectRingOver(root.locator('[data-cell="1-1"]'), surface)
  })
}

test('@a11y nebulavirtualtable anuncia el total de filas, los índices y el orden', async ({ page }) => {
  const root = await open(page, 'ordenada')
  const grid = root.getByRole('grid', { name: 'Facturas' })
  await expect(grid).toHaveAttribute('aria-rowcount', '10001')
  await expect(grid).toHaveAttribute('aria-colcount', '4')
  await expect(root.locator('[role="row"][aria-rowindex="1"]')).toHaveCount(1)
  await expect(root.getByRole('columnheader', { name: 'Importe' })).toHaveAttribute('aria-sort', 'descending')
  await expect(root.locator('[role="grid"] [tabindex="0"]')).toHaveCount(1)
})
