import { expect, test } from '@playwright/test'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { axeSuite, ringSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulafilterchips'
const VARIANTES: readonly string[] = VARIANTS.NebulaFilterChips

axeSuite({ storyId: ID, variants: VARIANTES })
ringSuite(ID, [{ variant: 'cinco', targets: [{ selector: 'button.tag-chip-remove', count: 5 }] }])

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de chips e iconos ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-cinco`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.tag-chip-text'), 'texto', 5)
    await expectContrast(page, root.locator('button.tag-chip-remove svg'), 'icono', 5)
  })
}

test(`@a11y ${ID} quita chips con teclado y mueve el foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-uno`)
  const remove = root.getByRole('button', { name: 'Quitar filtro Estado' })
  await page.keyboard.press('Tab')
  await expectFocusRing(page, remove)
  await page.keyboard.press('Space')
  await expect(root.getByRole('group', { name: 'Filtros activos' })).toBeFocused()
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-cinco`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.n-chips, .n-chips *'))
  })
}
