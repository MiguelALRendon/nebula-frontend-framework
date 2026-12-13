import { expect, test } from '@playwright/test'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite, ringSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulatransfer'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaTransfer })
ringSuite(ID, [{ variant: 'basica', targets: [{ selector: '.move-all-right, .move-all-left', count: 2 }] }])

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de titulos, contadores y asas ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-basica`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.title'), 'texto', 2)
    await expectContrast(page, root.locator('.count'), 'texto', 2)
    await expectContrast(page, root.locator('.grip svg'), 'icono', 2)
  })
}

test(`@a11y ${ID} mueve con Enter y reordena con teclado`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-basica`)
  const assigned = root.locator('.side.assigned')
  const available = root.locator('.side.available')
  await page.keyboard.press('Tab')
  await expectFocusRing(page, available.getByRole('option').first())
  await page.keyboard.press('Enter')
  await expect(root.getByTestId('events')).toHaveText('ventas,compras,admin')
  await expect(assigned.getByRole('option').first()).toBeFocused()
  await page.keyboard.press('Space')
  await assigned.getByRole('button', { name: 'Bajar el elemento seleccionado' }).focus()
  await page.keyboard.press('Enter')
  await expect(root.getByTestId('events')).toHaveText('compras,ventas,admin')
  await expect(root.locator('[aria-live="polite"]')).toHaveText('Elemento movido a la posición 2 de 3')
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-basica`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.n-list-row, .btn'))
  })
}
