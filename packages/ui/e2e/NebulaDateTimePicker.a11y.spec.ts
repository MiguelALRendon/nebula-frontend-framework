import { expect, test } from '@playwright/test'
import { ringSuite } from './suites'
import { axeSuite } from './suites'
import { expectContrast, expectDialogClean, expectFieldRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant, dialogFor } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebuladatetimepicker'
const CERRADOS = [...VARIANTS.NebulaDateTimePicker]
const ABIERTOS = ['abierto', 'abierto-vacio']

axeSuite({ storyId: ID, variants: CERRADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} el dialogo abierto no tiene violaciones axe ${combo.id}`, async ({ page }) => {
    for (const variant of ABIERTOS) {
      const root = await openVariant(page, ID, `${ID}-${variant}`)
      await applyCombo(page, combo)
      await root.locator('button.dt-field').first().click()
      const dialog = await dialogFor(root.locator('button.dt-field'))
      await expect(dialog).toBeVisible()
      await expectDialogClean(page, dialog)
    }
  })
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de etiqueta, valor, dias y horas ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-valor`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.dt-label'), 'texto', 1)
    await expectContrast(page, root.locator('.dt-value'), 'texto', 1)
    await root.locator('button.dt-field').click()
    const dialog = await dialogFor(root.locator('button.dt-field'))
    await expect(dialog).toBeVisible()
    await expectContrast(page, dialog.locator('.cg-month'), 'texto', 1)
    await expectContrast(page, dialog.locator('.cg-day.is-edge .cg-num'), 'texto', 1)
    await expectContrast(page, dialog.locator('[data-iso="2026-03-10"] .cg-num'), 'texto', 1)
    await expectContrast(page, dialog.locator('.cg-dow').first(), 'texto', 1)
    await expectContrast(page, dialog.locator('[role="option"][aria-selected="true"] .tc-text'), 'texto', 2)
    await expectContrast(page, dialog.locator('[data-list="hour"][data-value="15"] .tc-text'), 'texto', 1)
  })

  test(`@a11y ${ID} Tab enfoca el campo con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-cerrado`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFieldRing(page, root.locator('button.dt-field'), root.locator('button.dt-field'))
  })
}

test(`@a11y ${ID} elegir un dia y una hora en la misma superficie actualiza el campo`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-abierto-vacio`)
  await root.locator('button.dt-field').click()
  const dialog = await dialogFor(root.locator('button.dt-field'))
  await expect(dialog.locator('[role="grid"]')).toBeVisible()
  await expect(dialog.locator('[role="listbox"]')).toHaveCount(2)
  await dialog.locator('[data-iso="2026-03-18"]').click()
  await expect(root.locator('.dt-value')).toHaveClass(/is-empty/)
  await dialog.locator('[data-list="hour"][data-value="9"]').click()
  await dialog.locator('[data-list="minute"][data-value="30"]').click()
  await expect(root.locator('.dt-value')).toContainText('09:30')
  await expect(root.locator('.dt-value')).toContainText('18')
})

test(`@a11y ${ID} con teclado la rejilla se mueve con flechas y Escape devuelve el foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-valor`)
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowDown')
  const dialog = await dialogFor(root.locator('button.dt-field'))
  await expect(dialog.locator('[data-iso="2026-03-18"]')).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(dialog.locator('[data-iso="2026-03-19"]')).toBeFocused()
  await page.keyboard.press('PageDown')
  await expect(dialog.locator('[data-iso="2026-04-19"]')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(root.locator('button.dt-field')).toBeFocused()
})

test(`@a11y ${ID} el campo deshabilitado no recibe foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(root.locator('button.dt-field')).not.toBeFocused()
})

test(`@a11y ${ID} el nombre accesible incluye etiqueta y valor`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-valor`)
  await expect(root.getByRole('combobox', { name: /Entrega programada/ })).toHaveCount(1)
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-valor`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('button.dt-field'))
  })
}
ringSuite('nebuladatetimepicker', [
  { variant: 'con-valor', targets: [{ selector: '.dt-field', count: 1 }] },
  {
    variant: 'con-valor',
    open: 'button.dt-field',
    targets: [
      { selector: '.cg-day.is-edge', count: 1 },
      { selector: '.cg-day.is-today', count: 1 },
      { selector: ".tc-opt[aria-selected='true']", count: 2 },
    ],
  },
])
