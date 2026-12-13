import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { expectContrast, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulareadonlyfield'
const VARIANTES: readonly string[] = VARIANTS.NebulaReadonlyField

axeSuite({ storyId: ID, variants: VARIANTES })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de etiqueta, valor y texto vacío ${combo.id}`, async ({ page }) => {
    for (const variant of ['importe', 'vacio']) {
      const root = await openVariant(page, ID, `${ID}-${variant}`)
      await applyCombo(page, combo)
      await expectContrast(page, root.locator('dt'), 'texto', 1)
      await expectContrast(page, root.locator('dd'), 'texto', 1)
    }
  })
}

test(`@a11y ${ID} expone término y definición sin paradas de teclado`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-texto`)
  await expect(root.getByRole('term')).toHaveText('Cliente')
  await expect(root.getByRole('definition')).toHaveText('Comercializadora del Norte')
  await page.keyboard.press('Tab')
  await expect(root.locator(':focus')).toHaveCount(0)
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-texto`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.n-readonly, .n-readonly *'))
  })
}
