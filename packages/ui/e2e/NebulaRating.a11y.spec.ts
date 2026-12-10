import { expect, test } from '@playwright/test'
import { axeSuite, ringSuite } from './suites'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'

const ID = 'nebularating'
const VARIANTES = ['cero', 'hover', 'presionado', 'foco', 'parcial', 'maximo', 'niveles', 'solo-lectura', 'deshabilitado']

axeSuite({ storyId: ID, variants: VARIANTES })
ringSuite(ID, [
  { variant: 'parcial', targets: [{ selector: '.rt-clear', count: 1 }] },
  { variant: 'niveles', targets: [{ selector: '.rt-bar', count: 3 }] },
])

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de etiqueta, valor y estrellas llenas y vacías ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-parcial`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.rt-label'), 'texto', 1)
    await expectContrast(page, root.locator('.rt-value'), 'texto', 1)
    await expectContrast(page, root.locator('.rt-step.is-on .n-icon'), 'icono', 3)
    await expectContrast(page, root.locator('.rt-step:not(.is-on) .n-icon'), 'icono', 2)
    await expectContrast(page, root.locator('.rt-clear .n-icon'), 'icono', 1)
    const niveles = await openVariant(page, ID, `${ID}-niveles`)
    await applyCombo(page, combo)
    await expectContrast(page, niveles.locator('.rt-value'), 'texto', 1)
  })

  test(`@a11y ${ID} Tab entra al paso elegido con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-parcial`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.getByRole('radio', { name: '3 de 5' }))
  })
}

test(`@a11y ${ID} con teclado las flechas, Home y End cambian el valor`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-parcial`)
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowRight')
  await expect(root.getByRole('radio', { name: '4 de 5' })).toHaveAttribute('aria-checked', 'true')
  await expect(root.getByRole('radio', { name: '4 de 5' })).toBeFocused()
  await page.keyboard.press('Home')
  await expect(root.getByRole('radio', { name: '1 de 5' })).toHaveAttribute('aria-checked', 'true')
  await page.keyboard.press('End')
  await expect(root.getByRole('radio', { name: '5 de 5' })).toHaveAttribute('aria-checked', 'true')
  await page.keyboard.press('Delete')
  await expect(root.locator('[aria-checked=true]')).toHaveCount(0)
  await expect(root.getByTestId('event-log')).toContainText('update:0')
})

test(`@a11y ${ID} solo lectura no cambia con teclado y deshabilitado no recibe foco`, async ({ page }) => {
  const lectura = await openVariant(page, ID, `${ID}-solo-lectura`)
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowRight')
  await expect(lectura.getByRole('radio', { name: '4 de 5' })).toHaveAttribute('aria-checked', 'true')
  const off = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(off.locator('[role=radio]:focus')).toHaveCount(0)
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-parcial`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.rt-step'))
  })
}
