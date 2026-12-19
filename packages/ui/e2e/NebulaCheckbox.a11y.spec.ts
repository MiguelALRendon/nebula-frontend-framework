import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { expectFocusRing } from './a11y-checks'
import { VARIANTS } from './variants'
import { keyboardToggleSuite, reducedMotionSuite } from './keyboardSuites'

const ID = 'nebulacheckbox'
const ESTADOS: readonly string[] = VARIANTS.NebulaCheckbox

axeSuite({ storyId: ID, variants: ESTADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} Tab enfoca el control con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.locator('.cb').first())
  })
}

keyboardToggleSuite({ storyId: ID, variant: 'reposo', selector: '.cb', attribute: 'aria-checked', before: 'false', after: 'true' })
reducedMotionSuite(ID, 'marcado', '.cb')

for (const variant of ['deshabilitado', 'deshabilitado-marcado']) {
  test(`@a11y ${ID} ${variant} no recibe foco ni cambia al pulsar`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-${variant}`)
    const box = root.locator('.cb')
    await expect(box).toBeDisabled()
    const before = await box.getAttribute('aria-checked')
    await page.keyboard.press('Tab')
    await expect(box).not.toBeFocused()
    await box.click({ force: true })
    await expect(box).toHaveAttribute('aria-checked', before!)
  })
}
