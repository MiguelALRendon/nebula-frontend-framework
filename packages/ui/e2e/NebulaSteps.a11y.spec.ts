import { expect, test } from '@playwright/test'
import { expectContrast } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulasteps'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaSteps })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-error`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.st-label'), 'texto', 4)
    await expectContrast(page, root.locator('.st-position'), 'texto', 4)
    await expectContrast(page, root.locator('.st-state'), 'texto', 3)
    await expectContrast(page, root.locator('.st-marker .n-num'), 'texto', 1)
    await expectContrast(page, root.locator('.st-marker .n-icon'), 'icono', 3)
  })
}
