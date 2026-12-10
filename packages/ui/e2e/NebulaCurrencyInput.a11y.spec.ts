import { expect, test } from '@playwright/test'
import { ringSuite } from './suites'
import { axeSuite } from './suites'
import { expectContrast, expectFieldRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'

const ID = 'nebulacurrencyinput'
const VARIANTS = ['reposo', 'hover', 'presionado', 'foco', 'vacio', 'negativo', 'error', 'deshabilitado', 'limite-alcanzado']

axeSuite({ storyId: ID, variants: VARIANTS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de etiqueta, texto y ayuda ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.ci-label'), 'texto', 1)
    await expectContrast(page, root.locator('.ci-hint'), 'texto', 1)
    await expectContrast(page, root.locator('.ci-input'), 'texto', 1)
  })

  test(`@a11y ${ID} contraste del aviso de error ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-error`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.ci-msg'), 'texto', 1)
  })

  test(`@a11y ${ID} Tab enfoca el campo con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFieldRing(page, root.locator('.ci-input'), root.locator('.ci-field'))
  })
}

test(`@a11y ${ID} las flechas cambian el valor y el campo anuncia su valor`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const input = root.locator('.ci-input')
  await page.keyboard.press('Tab')
  await expect(input).toHaveValue('1234.5')
  await page.keyboard.press('ArrowUp')
  await expect(input).toHaveValue('1235.5')
  await page.keyboard.press('ArrowDown')
  await expect(input).toHaveValue('1234.5')
  await page.keyboard.press('ArrowDown')
  await expect(input).toHaveValue('1233.5')
})

test(`@a11y ${ID} un texto invalido se anuncia con aria-invalid y aria-describedby`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const input = root.locator('.ci-input')
  await input.focus()
  await input.fill('abc')
  await page.keyboard.press('Tab')
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  const alert = root.getByRole('alert')
  await expect(alert).toHaveText('Escribe un número válido.')
  const describedBy = (await input.getAttribute('aria-describedby')) ?? ''
  expect(describedBy.split(' ')).toContain((await alert.getAttribute('id')) ?? '')
})

test(`@a11y ${ID} el campo deshabilitado no recibe foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(root.locator('.ci-input')).not.toBeFocused()
  await expect(root.locator('.ci-input')).toBeDisabled()
})

test(`@a11y ${ID} el nombre accesible es la etiqueta`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  await expect(root.locator('.ci-input')).toHaveAccessibleName(/Cantidad|Importe|Descuento/)
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.ci-field, .ci-input'))
  })
}
ringSuite('nebulacurrencyinput', [{ variant: 'reposo', targets: [{ selector: '.ci-field', count: 1 }] }])
