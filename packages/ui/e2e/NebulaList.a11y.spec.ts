import { expect, test } from '@playwright/test'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulalist'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaList })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de texto, marca y estados ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-seleccionada`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.li-title'), 'texto', 3)
    await expectContrast(page, root.locator('.li-subtitle'), 'texto', 3)
    await expectContrast(page, root.locator('.li-meta'), 'texto', 3)
    await expectContrast(page, root.locator('.li-check'), 'icono', 2)
  })
}

test(`@a11y ${ID} listbox multiple con teclado y foco visible`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-multiple`)
  const options = root.getByRole('option')
  await page.keyboard.press('Tab')
  await expectFocusRing(page, options.nth(0))
  await page.keyboard.press('Space')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Space')
  await expect(root.locator('[aria-selected="true"]')).toHaveCount(2)
  await page.keyboard.press('End')
  await expect(options.nth(2)).toBeFocused()
  await page.keyboard.press('Home')
  await expect(options.nth(0)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(root.getByTestId('events')).toHaveText('activate:norte')
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-seleccionada`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.n-list, .n-list li, .n-list-item'))
  })
}
