import { expect, test } from '@playwright/test'
import { expectContrast, expectFocusRing } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulalink'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaLink })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-pestana-nueva`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.n-link'), 'texto', 1)
    await expectContrast(page, root.locator('.n-link .n-icon'), 'icono', 1)
  })
}

for (const combo of buildMatrix().filter((entry) => entry.density === 'comfortable' && entry.motion === 'normal')) {
  test(`@a11y ${ID} foco visible al tabular ${combo.theme}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-externo`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.getByRole('link', { name: 'Centro de ayuda (enlace externo)' }))
  })
}
