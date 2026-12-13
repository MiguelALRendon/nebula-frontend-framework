import { expect, test } from '@playwright/test'
import { ringSuite } from './suites'
import { axeSuite } from './suites'
import { expectContrast, expectDialogClean, expectFieldRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant, dialogFor } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulatimepicker'
const CERRADOS = [...VARIANTS.NebulaTimePicker]
const ABIERTOS = ['abierto', 'abierto-con-limites']

axeSuite({ storyId: ID, variants: CERRADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} el dialogo abierto no tiene violaciones axe ${combo.id}`, async ({ page }) => {
    for (const variant of ABIERTOS) {
      const root = await openVariant(page, ID, `${ID}-${variant}`)
      await applyCombo(page, combo)
      await root.locator('.tp-open').first().click()
      const dialog = await dialogFor(root.locator('.tp-input'))
      await expect(dialog).toBeVisible()
      await expectDialogClean(page, dialog)
    }
  })
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de etiqueta, valor y opciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-abierto`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.tp-label'), 'texto', 1)
    await expectContrast(page, root.locator('.tp-input'), 'texto', 1)
    await expectContrast(page, root.locator('.tp-open .n-icon'), 'icono', 1)
    await root.locator('.tp-input').click()
    await page.keyboard.press('ArrowDown')
    const dialog = await dialogFor(root.locator('.tp-input'))
    await expect(dialog).toBeVisible()
    await expectContrast(page, dialog.locator('[aria-selected="true"] .tc-text'), 'texto', 2)
    await expectContrast(page, dialog.locator('[data-list="hour"][data-value="15"] .tc-text'), 'texto', 1)
  })

  test(`@a11y ${ID} Tab enfoca el campo con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-cerrado`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFieldRing(page, root.locator('.tp-input'), root.locator('.tp-field'))
  })
}

test(`@a11y ${ID} abrir con teclado, bajar a 14 y a 30 y confirmar con Enter muestra 14:30`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cerrado`)
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowDown')
  const dialog = await dialogFor(root.locator('.tp-input'))
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveAttribute('aria-label', 'Elegir hora')
  await expect(root.locator('.tp-input')).toHaveAttribute('aria-expanded', 'true')
  for (let index = 0; index < 15; index += 1) await page.keyboard.press('ArrowDown')
  await expect(dialog.locator('[data-list="hour"][aria-selected="true"]')).toHaveText('14')
  await page.keyboard.press('Tab')
  for (let index = 0; index < 30; index += 1) await page.keyboard.press('ArrowDown')
  await expect(dialog.locator('[data-list="minute"][aria-selected="true"]')).toHaveText('30')
  await page.keyboard.press('Enter')
  await expect(dialog).toHaveCount(0)
  await expect(root.locator('.tp-input')).toHaveValue('14:30')
  await expect(root.locator('.tp-input')).toBeFocused()
})

test(`@a11y ${ID} Escape cierra y devuelve el foco, y escribir 1430 se normaliza`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cerrado`)
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowDown')
  const dialog = await dialogFor(root.locator('.tp-input'))
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(root.locator('.tp-input')).toBeFocused()
  await page.keyboard.type('1430')
  await page.keyboard.press('Enter')
  await expect(root.locator('.tp-input')).toHaveValue('14:30')
})

test(`@a11y ${ID} el campo deshabilitado no recibe foco ni abre`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(root.locator('.tp-input')).not.toBeFocused()
  await expect(root.locator('.tp-input')).toBeDisabled()
})

test(`@a11y ${ID} el nombre accesible es la etiqueta`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cerrado`)
  await expect(root.getByRole('combobox', { name: 'Hora de entrega' })).toHaveCount(1)
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-cerrado`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.tp-open'))
  })
}
ringSuite('nebulatimepicker', [
  {
    variant: 'con-valor',
    targets: [
      { selector: '.tp-field', count: 1 },
      { selector: '.tp-open', count: 1 },
    ],
  },
  { variant: 'con-valor', open: '.tp-open', targets: [{ selector: ".tc-opt[aria-selected='true']", count: 2 }] },
])
