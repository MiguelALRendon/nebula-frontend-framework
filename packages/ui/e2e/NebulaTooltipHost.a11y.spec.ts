import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'
import AxeBuilder from '@axe-core/playwright'

const ID = 'nebulatooltiphost'
const ESTADOS: readonly string[] = VARIANTS.NebulaTooltipHost

axeSuite({ storyId: ID, variants: ESTADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} el tooltip abierto con el foco no tiene violaciones axe ${combo.id}`, async ({ page }) => {
    await openVariant(page, ID, `${ID}-visible`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await page.locator('[role=tooltip]').waitFor()
    const results = await new AxeBuilder({ page }).include('[role=tooltip]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    expect(results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`)).toEqual([])
  })
}

test(`@a11y ${ID} el tooltip aparece al enfocar con teclado y Escape lo descarta sin mover el foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-visible`)
  const button = root.getByRole('button', { name: 'Más información' })
  await page.keyboard.press('Tab')
  await expect(button).toBeFocused()
  await expect(page.locator('[role=tooltip]')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('[role=tooltip]')).toHaveCount(0)
  await expect(button).toBeFocused()
})
