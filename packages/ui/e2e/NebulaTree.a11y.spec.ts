import { expect, test } from '@playwright/test'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulatree'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaTree })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste del nodo seleccionado y del expansor ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-seleccionado`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('[aria-selected="true"] .tree-content'), 'texto', 1)
    await expectContrast(page, root.locator('.tree-toggle:not(.leaf) svg'), 'icono', 3)
  })
}

test(`@a11y ${ID} recorre y selecciona con teclado`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-colapsado`)
  const item = (name: string) => root.getByRole('treeitem', { name, exact: true })
  await page.keyboard.press('Tab')
  await expectFocusRing(page, item('Activo'))
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowDown')
  await expect(item('Activo circulante')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(item('Activo circulante')).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('ArrowLeft')
  await expect(item('Activo')).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(item('Activo')).toHaveAttribute('aria-expanded', 'false')
})

for (const combo of buildMatrix().filter((entry) => entry.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-expandido`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.tree-row, .tree-toggle .n-icon'))
  })
}
