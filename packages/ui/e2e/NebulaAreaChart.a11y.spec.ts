import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { expectFocusRing } from './a11y-checks'
import { VARIANTS } from './variants'

const ID = 'nebulaareachart'
const ESTADOS: readonly string[] = VARIANTS.NebulaAreaChart

axeSuite({ storyId: ID, variants: ESTADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} el gráfico se enfoca con Tab y las flechas recorren los puntos ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-dos-series`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    const svg = root.locator('svg').first()
    await expectFocusRing(page, svg)
    await expect(root.locator('.tip')).toHaveCount(0)
    await page.keyboard.press('ArrowRight')
    await expect(root.locator('.tip strong')).toBeVisible()
    const first = await root.locator('.tip strong').textContent()
    await page.keyboard.press('ArrowRight')
    await expect(root.locator('.tip strong')).not.toHaveText(first ?? '')
  })
}
