import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { expectFocusRing } from './a11y-checks'
import { VARIANTS } from './variants'
import { keyboardToggleSuite, reducedMotionSuite } from './keyboardSuites'

const ID = 'nebulaswitch'
const ESTADOS: readonly string[] = VARIANTS.NebulaSwitch

axeSuite({ storyId: ID, variants: ESTADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} Tab enfoca el control con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-apagado`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.locator('.sw').first())
  })
}

keyboardToggleSuite({ storyId: ID, variant: 'apagado', selector: '.sw', attribute: 'aria-checked', before: 'false', after: 'true' })
reducedMotionSuite(ID, 'encendido', '.sw, .sw .knob')
