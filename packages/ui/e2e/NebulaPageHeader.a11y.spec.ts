import { expect, test } from '@playwright/test'
import { expectContrast, expectFocusRing } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulapageheader'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaPageHeader })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-default`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.ph-heading'), 'texto', 1)
    await expectContrast(page, root.locator('.badge > span'), 'texto', 1)
    await expectContrast(page, root.locator('.badge .n-icon'), 'icono', 1)
    await expectContrast(page, root.locator('.bc-link'), 'texto', 3)
  })
}

for (const combo of buildMatrix().filter((entry) => entry.density === 'comfortable' && entry.motion === 'normal')) {
  test(`@a11y ${ID} recorre migas y acciones con foco visible ${combo.theme}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-default`)
    await applyCombo(page, combo)
    for (const name of ['Inicio', 'Ventas', 'Pedidos']) {
      await page.keyboard.press('Tab')
      await expectFocusRing(page, root.getByRole('link', { name }))
    }
    for (const name of ['Duplicar', 'Guardar']) {
      await page.keyboard.press('Tab')
      await expectFocusRing(page, root.getByRole('button', { name }))
    }
  })
}
