import { expect, test } from '@playwright/test'
import { ringSuite } from './suites'
import { axeSuite } from './suites'
import { expectContrast, expectDialogClean, expectFieldRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant, dialogFor } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebuladaterangepicker'
const CERRADOS = [...VARIANTS.NebulaDateRangePicker]
const ABIERTOS = ['abierto', 'parcial']

axeSuite({ storyId: ID, variants: CERRADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} el dialogo abierto no tiene violaciones axe ${combo.id}`, async ({ page }) => {
    for (const variant of ABIERTOS) {
      const root = await openVariant(page, ID, `${ID}-${variant}`)
      await applyCombo(page, combo)
      await root.locator('button.dr-field').first().click()
      const dialog = await dialogFor(root.locator('button.dr-field'))
      await expect(dialog).toBeVisible()
      await expectDialogClean(page, dialog)
    }
  })
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de valor, dias, rango y atajos ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-rango`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.dr-label'), 'texto', 1)
    await expectContrast(page, root.locator('.dr-value'), 'texto', 1)
    await root.locator('button.dr-field').click()
    const dialog = await dialogFor(root.locator('button.dr-field'))
    await expect(dialog).toBeVisible()
    await expectContrast(page, dialog.locator('.cg-day.is-edge .cg-num'), 'texto', 2)
    await expectContrast(page, dialog.locator('.cg-day.is-in .cg-num').first(), 'texto', 1)
    await expectContrast(page, dialog.locator('[data-iso="2026-03-20"] .cg-num'), 'texto', 1)
    await expectContrast(page, dialog.locator('.dr-shortcuts button .btn-label').first(), 'texto', 1)
  })

  test(`@a11y ${ID} el rango se distingue por forma y borde y no solo por color ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-rango`)
    await applyCombo(page, combo)
    await root.locator('button.dr-field').click()
    const dialog = await dialogFor(root.locator('button.dr-field'))
    const inside = await dialog
      .locator('.cg-day.is-in')
      .first()
      .evaluate((element) => getComputedStyle(element).boxShadow)
    const outside = await dialog.locator('[data-iso="2026-03-20"]').evaluate((element) => getComputedStyle(element).boxShadow)
    expect(inside).not.toBe('none')
    expect(inside).not.toBe(outside)
    const edge = await dialog
      .locator('.cg-day.is-edge')
      .first()
      .evaluate((element) => getComputedStyle(element).boxShadow)
    expect(edge).not.toBe(inside)
  })

  test(`@a11y ${ID} Tab enfoca el campo con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-cerrado`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFieldRing(page, root.locator('button.dr-field'), root.locator('button.dr-field'))
  })
}

test(`@a11y ${ID} clic en ultimos 30 dias marca 30 dias en total entre febrero y marzo`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cerrado`)
  const field = root.locator('button.dr-field')
  await field.click()
  const dialog = await dialogFor(field)
  await dialog.getByRole('button', { name: 'Últimos 30 días' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(root.locator('.dr-value')).toContainText('14')
  await expect(root.locator('.dr-value')).toContainText('15')
  await field.click()
  const marked = dialog.locator('.cg-day.is-in, .cg-day.is-edge')
  await expect(dialog.locator('.cg-month')).toHaveText(/febrero/i)
  await expect(marked).toHaveCount(15)
  await expect(dialog.locator('.cg-day.is-edge')).toHaveCount(1)
  await dialog.getByRole('button', { name: 'Mes siguiente' }).click()
  await expect(dialog.locator('.cg-month')).toHaveText(/marzo/i)
  await expect(marked).toHaveCount(15)
  await expect(dialog.locator('.cg-day.is-edge')).toHaveCount(1)
})

test(`@a11y ${ID} clic en este mes fija el primer y el ultimo dia del mes`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cerrado`)
  const field = root.locator('button.dr-field')
  await field.click()
  const dialog = await dialogFor(field)
  await dialog.getByRole('button', { name: 'Este mes' }).click()
  await field.click()
  await expect(dialog.locator('.cg-day.is-edge')).toHaveCount(2)
  await expect(dialog.locator('.cg-day.is-in')).toHaveCount(29)
})

test(`@a11y ${ID} dos clics definen el rango y la vista previa aparece tras el primero`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cerrado`)
  await root.locator('button.dr-field').click()
  const dialog = await dialogFor(root.locator('button.dr-field'))
  await dialog.locator('[data-iso="2026-03-10"]').click()
  await dialog.locator('[data-iso="2026-03-13"]').hover()
  await expect(dialog.locator('[data-iso="2026-03-12"]')).toHaveClass(/is-in/)
  await dialog.locator('[data-iso="2026-03-13"]').click()
  await expect(dialog).toHaveCount(0)
  await expect(root.locator('.dr-value')).toContainText('10')
})

test(`@a11y ${ID} el campo deshabilitado no recibe foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(root.locator('button.dr-field')).not.toBeFocused()
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-rango`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('button.dr-field'))
  })
}
ringSuite('nebuladaterangepicker', [
  { variant: 'con-rango', targets: [{ selector: '.dr-field', count: 1 }] },
  {
    variant: 'con-rango',
    open: 'button.dr-field',
    targets: [
      { selector: '.cg-day.is-edge', count: 2 },
      { selector: '.dr-shortcuts button', count: 2 },
    ],
  },
])
