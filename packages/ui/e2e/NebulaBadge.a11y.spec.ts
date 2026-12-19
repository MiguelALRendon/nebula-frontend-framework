import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { expectContrast } from './a11y-checks'
import { VARIANTS } from './variants'

const ID = 'nebulabadge'
const ESTADOS: readonly string[] = VARIANTS.NebulaBadge

axeSuite({ storyId: ID, variants: ESTADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste del texto en comodo y compacto ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-tonos`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.badge .text'), 'texto', 4)
  })
}
