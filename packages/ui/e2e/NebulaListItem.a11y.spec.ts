import { expect, test } from '@playwright/test'
import { expectContrast, expectFocusRing } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulalistitem'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaListItem })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de texto ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.li-title'), 'texto', 1)
    await expectContrast(page, root.locator('.li-subtitle'), 'texto', 1)
    await expectContrast(page, root.locator('.li-meta'), 'texto', 1)
  })
}

test(`@a11y ${ID} Tab llega al titulo y a la accion y Enter la dispara`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-completa`)
  await page.keyboard.press('Tab')
  await expectFocusRing(page, root.getByRole('button', { name: 'Editar pedido' }))
  await page.keyboard.press('Enter')
  await expect(root.getByTestId('events')).toHaveText('editar')
})
