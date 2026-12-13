import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { expectContrast, expectControlRings, expectFocusRing } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant, settled } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebuladropdown'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaDropdown })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.btn-label'), 'texto', 1)
    await expectContrast(page, root.locator('.dd-chevron'), 'icono', 1)
    await expectControlRings(root.locator('.n-dropdown'), 1, `disparador ${combo.theme}`)
  })
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} menu abierto sin violaciones, teclado y retorno de foco ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    const trigger = root.getByRole('button', { name: 'Acciones' })
    await trigger.press('ArrowDown')
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await settled(menu)
    const results = await new AxeBuilder({ page }).include('.gmenu').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect(results.violations.map((violation) => violation.id)).toEqual([])
    await page.keyboard.press('ArrowDown')
    await expectFocusRing(page, page.getByRole('menuitem', { name: 'Duplicar' }))
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await trigger.press('Enter')
    await expect(menu).toBeVisible()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(root.getByTestId('events')).toHaveText('duplicar')
    await expect(menu).toHaveCount(0)
    await expectFocusRing(page, trigger)
  })
}
