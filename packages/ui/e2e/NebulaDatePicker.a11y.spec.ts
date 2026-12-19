import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { expectContrast, expectFocusRing } from './a11y-checks'
import { VARIANTS } from './variants'
import { popupKeyboardSuite } from './keyboardSuites'

const ID = 'nebuladatepicker'
const ESTADOS: readonly string[] = VARIANTS.NebulaDatePicker

axeSuite({ storyId: ID, variants: ESTADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste del texto en comodo y compacto ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-valor`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.val'), 'texto', 1)
  })
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} Tab enfoca el control con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-cerrado`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.locator('button.control').first())
  })
}

popupKeyboardSuite({ storyId: ID, variant: 'cerrado', trigger: 'button.control', popup: '[role=dialog]', open: 'ArrowDown' })
