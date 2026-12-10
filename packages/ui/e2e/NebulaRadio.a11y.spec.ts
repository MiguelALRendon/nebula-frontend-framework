import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { expectContrast, expectFillContrast, expectControlRings, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'

const ID = 'nebularadio'
const VARIANTS = ['reposo', 'seleccionado', 'hover', 'presionado', 'foco', 'deshabilitado', 'deshabilitado-seleccionado']

axeSuite({ storyId: ID, variants: VARIANTS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de etiqueta y punto ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-seleccionado`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.nr-label'), 'texto', 2)
    await expectContrast(page, root.locator('.is-selected .nr-dot'), 'icono', 1)
  })

  test(`@a11y ${ID} Tab enfoca el radio con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.locator('[role=radio]').first())
  })
}

test(`@a11y ${ID} Space elige el radio enfocado`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  await expect(root.locator('[role=radio]').first()).toHaveAttribute('aria-checked', 'true')
  await expect(root.locator('[role=radio]').nth(1)).toHaveAttribute('aria-checked', 'false')
})

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} el texto deshabilitado conserva 4.5:1 ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-deshabilitado`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.nr.is-disabled .nr-label'), 'texto', 2)
  })
}

test(`@a11y ${ID} el radio deshabilitado no entra en el orden de tabulacion`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(root.locator('[role=radio]').first()).not.toBeFocused()
  await expect(root.locator('[role=radio]').first()).toBeDisabled()
})

test(`@a11y ${ID} el nombre accesible de cada radio es su etiqueta visible`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  await expect(root.getByRole('radio', { name: 'Factura electrónica' })).toHaveCount(1)
  await expect(root.getByRole('radio', { name: 'Nota de crédito' })).toHaveCount(1)
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-seleccionado`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.nr-control, .nr-dot'))
  })
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} el contorno de los controles se distingue del fondo con 3:1 ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await expectControlRings(root.locator('.nr-control'), 2, `nebularadio ${combo.id}`)
  })
}
