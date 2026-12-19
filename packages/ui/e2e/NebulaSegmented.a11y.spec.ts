import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { expectFocusRing } from './a11y-checks'
import { VARIANTS } from './variants'
import { keyboardToggleSuite, reducedMotionSuite } from './keyboardSuites'

const ID = 'nebulasegmented'
const ESTADOS: readonly string[] = VARIANTS.NebulaSegmented

axeSuite({ storyId: ID, variants: ESTADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} Tab enfoca el control con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-iconos`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.locator('.seg button:not(.on)').first())
  })
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} el segmento elegido enfocado conserva el anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-iconos`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    const chosen = root.locator('.seg button.on').first()
    await chosen.focus()
    await expectFocusRing(page, chosen)
  })
}

keyboardToggleSuite({ storyId: ID, variant: 'iconos', selector: '.seg button:nth-of-type(2)', attribute: 'aria-checked', before: 'false', after: 'true' })
keyboardToggleSuite({
  storyId: ID,
  variant: 'texto',
  selector: '.seg button:nth-of-type(2)',
  attribute: 'aria-checked',
  before: 'false',
  after: 'true',
  key: 'Enter',
})
reducedMotionSuite(ID, 'iconos', '.seg button')

test(`@a11y ${'nebulasegmented'} deshabilitado no recibe foco ni cambia al pulsar`, async ({ page }) => {
  const root = await openVariant(page, 'nebulasegmented', 'nebulasegmented-deshabilitado')
  const buttons = root.locator('.seg button')
  await expect(root.locator('.seg')).toHaveAttribute('aria-disabled', 'true')
  await expect(buttons.first()).toBeDisabled()
  await expect(buttons.nth(1)).toBeDisabled()
  await page.keyboard.press('Tab')
  await expect(buttons.first()).not.toBeFocused()
  await buttons.nth(1).click({ force: true })
  await expect(buttons.first()).toHaveAttribute('aria-checked', 'true')
})

test('@a11y nebulasegmented una opción deshabilitada se omite y las demás siguen activas', async ({ page }) => {
  const root = await openVariant(page, 'nebulasegmented', 'nebulasegmented-opcion-deshabilitada')
  const buttons = root.locator('.seg button')
  await expect(buttons.nth(1)).toBeDisabled()
  await expect(buttons.first()).toBeEnabled()
  await page.keyboard.press('Tab')
  await expect(buttons.first()).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(buttons.nth(1)).not.toBeFocused()
})
