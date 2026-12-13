import { expect, test } from '@playwright/test'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { axeSuite, ringSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulatabletoolbar'
const VARIANTES: readonly string[] = VARIANTS.NebulaTableToolbar

axeSuite({ storyId: ID, variants: VARIANTES })
ringSuite(ID, [{ variant: 'seleccion', targets: [{ selector: 'button.quick, button.bulk', count: 4 }] }])

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste del contador y los iconos ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-seleccion`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.count'), 'texto', 1)
    await expectContrast(page, root.locator('button.bulk svg'), 'icono', 2)
  })
}

test(`@a11y ${ID} alterna un filtro rapido con teclado con foco visible`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const filter = root.getByRole('button', { name: 'Vencidos' })
  await filter.focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  await expectFocusRing(page, filter)
  await page.keyboard.press('Enter')
  await expect(filter).toHaveAttribute('aria-pressed', 'true')
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-seleccion`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.n-toolbar .quick, .n-toolbar .quick *'))
  })
}
