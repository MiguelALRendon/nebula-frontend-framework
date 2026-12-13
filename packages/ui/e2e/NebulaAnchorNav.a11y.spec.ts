import { expect, test } from '@playwright/test'
import { expectContrast, expectFocusRing } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulaanchornav'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaAnchorNav })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-default`)
    await applyCombo(page, combo)
    await expect(root.locator('.an-link[aria-current]')).toHaveCount(1)
    await expectContrast(page, root.locator('.an-text'), 'texto', 4)
  })
}

for (const combo of buildMatrix().filter((entry) => entry.density === 'comfortable' && entry.motion === 'normal')) {
  test(`@a11y ${ID} recorre el indice con foco visible ${combo.theme}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-default`)
    await applyCombo(page, combo)
    for (const name of ['Datos generales', 'Entrega']) {
      await page.keyboard.press('Tab')
      await expectFocusRing(page, root.getByRole('link', { name }))
    }
  })
}
