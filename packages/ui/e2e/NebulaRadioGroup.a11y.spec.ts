import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'

const ID = 'nebularadiogroup'
const VARIANTS = ['reposo', 'seleccionado', 'horizontal', 'hover', 'presionado', 'foco', 'opcion-deshabilitada', 'deshabilitado']

axeSuite({ storyId: ID, variants: VARIANTS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de leyenda, etiquetas y punto ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-seleccionado`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.ng-legend'), 'texto', 1)
    await expectContrast(page, root.locator('.nr-label'), 'texto', 3)
    await expectContrast(page, root.locator('.is-selected .nr-dot'), 'icono', 1)
  })

  test(`@a11y ${ID} Tab entra en el elegido con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-seleccionado`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.locator('[role=radio]').nth(1))
  })
}

test(`@a11y ${ID} las flechas mueven y seleccionan, Tab sale del grupo`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const radios = root.locator('[role=radio]')
  await page.keyboard.press('Tab')
  await expect(radios.nth(0)).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(radios.nth(1)).toBeFocused()
  await expect(radios.nth(1)).toHaveAttribute('aria-checked', 'true')
  await expect(root.locator('[aria-checked=true]')).toHaveCount(1)
  await page.keyboard.press('End')
  await expect(radios.nth(2)).toHaveAttribute('aria-checked', 'true')
  await page.keyboard.press('Home')
  await expect(radios.nth(0)).toHaveAttribute('aria-checked', 'true')
  await page.keyboard.press('Tab')
  await expect(radios.nth(0)).not.toBeFocused()
  await expect(radios.nth(1)).not.toBeFocused()
})

test(`@a11y ${ID} las flechas saltan la opcion deshabilitada`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-opcion-deshabilitada`)
  const radios = root.locator('[role=radio]')
  await page.keyboard.press('Tab')
  await expect(radios.nth(0)).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(radios.nth(2)).toBeFocused()
  await expect(radios.nth(1)).toHaveAttribute('aria-checked', 'false')
})

test(`@a11y ${ID} el grupo se nombra con su leyenda`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  await expect(root.getByRole('radiogroup', { name: 'Periodicidad de facturación' })).toHaveCount(1)
})

test(`@a11y ${ID} el grupo deshabilitado ignora las flechas`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await root.locator('legend').click()
  await page.keyboard.press('ArrowDown')
  await expect(root.locator('[aria-checked=true]')).toHaveCount(1)
  await expect(root.locator('[role=radio]').nth(0)).toHaveAttribute('aria-checked', 'true')
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-seleccionado`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.nr-control, .nr-dot'))
  })
}
