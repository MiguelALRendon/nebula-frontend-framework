import { expect, test } from '@playwright/test'
import { expectContrast, expectControlRings, expectFocusRing } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulabreadcrumb'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaBreadcrumb })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-default`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.bc-link'), 'texto', 2)
    await expectContrast(page, root.locator('.bc-current'), 'texto', 1)
    await expectContrast(page, root.locator('li > .n-icon'), 'icono', 2)
  })
}

for (const combo of buildMatrix().filter((entry) => entry.density === 'comfortable' && entry.motion === 'normal')) {
  test(`@a11y ${ID} recorre las migas con foco visible ${combo.theme}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-default`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.getByRole('link', { name: 'Inicio' }))
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.getByRole('link', { name: 'Ventas' }))
  })
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} ruta colapsada y menu en movil ${combo.id}`, async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 700 })
    const root = await openVariant(page, ID, `${ID}-larga`)
    await applyCombo(page, combo)
    const more = root.getByRole('button', { name: 'Mostrar ruta completa' })
    await expectControlRings(more, 1, `boton de ruta ${combo.theme}`)
    await more.press('Enter')
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await page.keyboard.press('ArrowDown')
    await expectFocusRing(page, page.getByRole('menuitem', { name: 'Ventas' }))
    await page.keyboard.press('Escape')
    await expect(more).toBeFocused()
    await expect(menu).toHaveCount(0)
  })
}
