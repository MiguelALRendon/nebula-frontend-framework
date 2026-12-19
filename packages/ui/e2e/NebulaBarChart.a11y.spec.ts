import { expect, test } from '@playwright/test'
import { auditFailures } from './a11y'
import AxeBuilder from '@axe-core/playwright'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulabarchart'
const ESTADOS: readonly string[] = VARIANTS.NebulaBarChart

axeSuite({ storyId: ID, variants: ESTADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} con-tabla abierta ${combo.id} sin violaciones axe y con los valores visibles`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-tabla`)
    await applyCombo(page, combo)
    await root.getByRole('button', { name: 'Ver datos' }).click()
    await expect(root.getByRole('button', { name: 'Ocultar datos' })).toHaveAttribute('aria-expanded', 'true')
    await expect(root.locator('table')).toBeVisible()
    await expect(root.locator('tbody td')).toHaveText(['5', '4', '9', '6', '3', '8', '7', '2'])
    const results = await new AxeBuilder({ page })
      .include('[data-testid="story-root"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(auditFailures({ violations: results.violations.map((v) => ({ id: v.id, nodes: v.nodes.length })), contrastIncomplete: 0 }, true)).toEqual([])
  })
}

test('@a11y nebulabarchart el botón Ver datos mide al menos 24 por 24 px', async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-tabla`)
  const box = await root.getByRole('button', { name: 'Ver datos' }).boundingBox()
  expect(box!.width).toBeGreaterThanOrEqual(24)
  expect(box!.height).toBeGreaterThanOrEqual(24)
})
