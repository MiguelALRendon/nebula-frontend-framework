import { expect, test } from '@playwright/test'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant, settled } from './helpers'
import { axeSuite, ringSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulasortablelist'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaSortableList })
ringSuite(ID, [{ variant: 'reposo', targets: [{ selector: '.handle', count: 3 }] }])

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de filas, asas y anuncio ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await root.locator('.handle').first().focus()
    await page.keyboard.press('Space')
    await expectContrast(page, root.locator('.li-title'), 'texto', 3)
    await expectContrast(page, root.locator('.announcement'), 'texto', 1)
    await expectContrast(page, root.locator('.handle svg'), 'icono', 3)
  })
}

test(`@a11y ${ID} toma, mueve y suelta con teclado y anuncia la posicion`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const first = root.getByRole('button', { name: 'Reordenar Capturar la solicitud' })
  await page.keyboard.press('Tab')
  await expectFocusRing(page, first)
  await page.keyboard.press('Space')
  await page.keyboard.press('ArrowDown')
  await expect(first).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(first).toBeFocused()
  await page.keyboard.press('Space')
  await expect(root.getByTestId('events')).toHaveText('2,3,1')
  await expect(root.locator('[aria-live="assertive"]')).toHaveText('Elemento movido a la posición 3 de 3')
  await expect(first).toBeFocused()
  await page.keyboard.press('Space')
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('Escape')
  await expect(root.getByTestId('events')).toHaveText('2,3,1')
  await expect(first).toBeFocused()
})

test(`@a11y ${ID} a 360px amplia a pantalla completa con foco atrapado`, async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  const root = await openVariant(page, ID, `${ID}-ampliado`)
  const expand = root.getByRole('button', { name: 'Reordenar lista' })
  await expand.click()
  const dialog = page.getByRole('dialog', { name: 'Pasos del flujo' })
  await expect(dialog).toBeFocused()
  await settled(dialog)
  const box = (await dialog.boundingBox())!
  expect([box.width, box.height]).toEqual([360, 740])
  await page.keyboard.press('Shift+Tab')
  await expect(dialog.getByRole('button', { name: 'Cerrar' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(expand).toBeFocused()
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.sort-row, .sort-row .btn'))
  })
}
