import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { expectContrast, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { colors, expectRingOver, opaque, openOrg, ORG, ratio } from './planningSupport'
import { meetsContrast, type Rgb } from '../src/utils/quality/contrast'
import { VARIANTS } from './variants'

const WHITE: Rgb = [255, 255, 255]

for (const variant of VARIANTS.NebulaOrgChart) {
  for (const combo of buildMatrix()) {
    test(`@a11y ${ORG}-${variant} ${combo.id} sin violaciones axe y con contraste`, async ({ page }) => {
      const root = await openOrg(page, variant)
      await applyCombo(page, combo)
      const results = await new AxeBuilder({ page })
        .include('[data-testid="story-root"]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`)).toEqual([])
      if (variant === 'vacio' || variant === 'muchas') return
      await expectContrast(page, root.locator('.name').first(), 'texto', 1)
      await expectContrast(page, root.locator('.role').first(), 'texto', 1)
      const board = opaque((await colors(root.locator('.scroll'))).background, WHITE)
      const card = opaque((await colors(root.locator('.card').first())).background, board)
      const line = await colors(root.locator('.node').nth(1), '::after')
      const lineRatio = ratio(opaque(line.borderLeft, board), board)
      expect(meetsContrast(lineRatio, 'icono'), `conector ${lineRatio.toFixed(2)}`).toBe(true)
      expect(card).toBeTruthy()
      if (variant !== 'extremo') {
        const icons = root.locator('.toggle .btn-icon')
        await expectContrast(page, icons, 'icono', await icons.count())
      }
      if (combo.motion === 'reduce') await expectNoTransitions(root.locator('.toggle').first())
    })
  }
}

for (const combo of buildMatrix().filter((item) => item.density === 'comfortable' && item.motion === 'normal')) {
  test(`@a11y ${ORG} anillo de foco del nodo y del botón ${combo.id}`, async ({ page }) => {
    const root = await openOrg(page, 'tres-niveles')
    await applyCombo(page, combo)
    const item = root.getByRole('treeitem', { name: /Ana Ruiz/ })
    await item.focus()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Tab')
    await expect(item).toBeFocused()
    await expectRingOver(item.locator(':scope > .card'), root.locator('.scroll'), item)
  })
}

test(`@a11y ${ORG} el árbol anuncia nivel, posición y estado expandido`, async ({ page }) => {
  const root = await openOrg(page, 'tres-niveles')
  const item = root.getByRole('treeitem', { name: /Beto Soto/ })
  await expect(item).toHaveAttribute('aria-level', '2')
  await expect(item).toHaveAttribute('aria-posinset', '1')
  await expect(item).toHaveAttribute('aria-setsize', '3')
  await expect(item).toHaveAttribute('aria-expanded', 'true')
  await expect(root.getByRole('tree', { name: 'Organigrama' })).toBeVisible()
  await expect(root.locator('[role="treeitem"][tabindex="0"]')).toHaveCount(1)
})
