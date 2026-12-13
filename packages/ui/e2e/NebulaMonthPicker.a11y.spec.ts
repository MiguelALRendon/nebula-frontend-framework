import { expect, test } from '@playwright/test'
import { ringSuite } from './suites'
import { axeSuite } from './suites'
import { expectContrast, expectDialogClean, expectFieldRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant, dialogFor } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulamonthpicker'
const CERRADOS = [...VARIANTS.NebulaMonthPicker]
const ABIERTOS = ['abierto', 'abierto-con-limites']

axeSuite({ storyId: ID, variants: CERRADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} el dialogo abierto no tiene violaciones axe ${combo.id}`, async ({ page }) => {
    for (const variant of ABIERTOS) {
      const root = await openVariant(page, ID, `${ID}-${variant}`)
      await applyCombo(page, combo)
      await root.locator('button.mp-field').first().click()
      const dialog = await dialogFor(root.locator('button.mp-field'))
      await expect(dialog).toBeVisible()
      await expectDialogClean(page, dialog)
    }
  })
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de valor, año y meses ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-valor`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.mp-label'), 'texto', 1)
    await expectContrast(page, root.locator('.mp-value'), 'texto', 1)
    await root.locator('button.mp-field').click()
    const dialog = await dialogFor(root.locator('button.mp-field'))
    await expect(dialog).toBeVisible()
    await expectContrast(page, dialog.locator('.mp-year'), 'texto', 1)
    await expectContrast(page, dialog.locator('.mp-month.is-selected .mp-name'), 'texto', 1)
    await expectContrast(page, dialog.locator('[data-month="7"] .mp-name'), 'texto', 1)
  })

  test(`@a11y ${ID} Tab enfoca el campo con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-cerrado`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFieldRing(page, root.locator('button.mp-field'), root.locator('button.mp-field'))
  })
}

test(`@a11y ${ID} cambiar de año con la flecha derecha y elegir un mes`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-valor`)
  await root.locator('button.mp-field').click()
  const dialog = await dialogFor(root.locator('button.mp-field'))
  await dialog.getByRole('button', { name: 'Año siguiente' }).click()
  await expect(dialog.locator('.mp-year')).toHaveText('2027')
  await dialog.locator('[data-month="5"]').click()
  await expect(dialog).toHaveCount(0)
  await expect(root.locator('.mp-value')).toContainText('2027')
})

test(`@a11y ${ID} con teclado las flechas mueven los meses y PageDown cambia de año`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-valor`)
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowDown')
  const dialog = await dialogFor(root.locator('button.mp-field'))
  await expect(dialog.locator('[data-month="2"]')).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(dialog.locator('[data-month="3"]')).toBeFocused()
  await page.keyboard.press('PageDown')
  await expect(dialog.locator('.mp-year')).toHaveText('2027')
  await page.keyboard.press('Enter')
  await expect(dialog).toHaveCount(0)
  await expect(root.locator('.mp-value')).toContainText('2027')
  await expect(root.locator('button.mp-field')).toBeFocused()
})

test(`@a11y ${ID} un mes fuera de los limites no se puede elegir`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-abierto-con-limites`)
  await root.locator('button.mp-field').click()
  const dialog = await dialogFor(root.locator('button.mp-field'))
  await expect(dialog.locator('[data-month="0"]')).toHaveAttribute('aria-disabled', 'true')
  await dialog.locator('[data-month="0"]').click({ force: true })
  await expect(dialog).toBeVisible()
  await expect(root.locator('.mp-value')).toContainText('2026')
})

test(`@a11y ${ID} el campo deshabilitado no recibe foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(root.locator('button.mp-field')).not.toBeFocused()
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-valor`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('button.mp-field'))
  })
}
ringSuite('nebulamonthpicker', [
  { variant: 'con-valor', targets: [{ selector: '.mp-field', count: 1 }] },
  {
    variant: 'con-valor',
    open: 'button.mp-field',
    targets: [
      { selector: '.mp-month.is-selected', count: 1 },
      { selector: '.mp-head button', count: 2 },
    ],
  },
])
