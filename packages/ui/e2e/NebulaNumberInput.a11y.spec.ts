import { expect, test } from '@playwright/test'
import { ringSuite } from './suites'
import { axeSuite } from './suites'
import { expectContrast, expectFieldRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulanumberinput'
const ESTADOS: readonly string[] = VARIANTS.NebulaNumberInput

axeSuite({ storyId: ID, variants: ESTADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de etiqueta, texto y ayuda ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.ni-label'), 'texto', 1)
    await expectContrast(page, root.locator('.ni-hint'), 'texto', 1)
    await expectContrast(page, root.locator('.ni-input'), 'texto', 1)
    await expectContrast(page, root.locator('.ni-btn .n-icon'), 'icono', 2)
  })

  test(`@a11y ${ID} contraste del aviso de error ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-error`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.ni-msg'), 'texto', 1)
  })

  test(`@a11y ${ID} Tab enfoca el campo con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFieldRing(page, root.locator('.ni-input'), root.locator('.ni-field'))
  })
}

test(`@a11y ${ID} las flechas cambian el valor y el campo anuncia su valor`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const input = root.locator('.ni-input')
  await page.keyboard.press('Tab')
  await expect(input).toHaveValue('12')
  await page.keyboard.press('ArrowUp')
  await expect(input).toHaveValue('13')
  await page.keyboard.press('ArrowDown')
  await expect(input).toHaveValue('12')
  await page.keyboard.press('ArrowDown')
  await expect(input).toHaveValue('11')
})

test(`@a11y ${ID} un texto invalido se anuncia con aria-invalid y aria-describedby`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const input = root.locator('.ni-input')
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
  await expect(root.locator('.ni-input')).not.toBeFocused()
  await expect(root.locator('.ni-input')).toBeDisabled()
})

test(`@a11y ${ID} el nombre accesible es la etiqueta`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  await expect(root.locator('.ni-input')).toHaveAccessibleName(/Cantidad|Importe|Descuento/)
})

test(`@a11y ${ID} declara spinbutton y los botones tienen etiqueta`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-limite-alcanzado`)
  const input = root.getByRole('spinbutton', { name: 'Cantidad' })
  await expect(input).toHaveAttribute('aria-valuemax', '20')
  await expect(input).toHaveAttribute('aria-valuenow', '20')
  await expect(root.getByRole('button', { name: 'Aumentar' })).toBeDisabled()
  await expect(root.getByRole('button', { name: 'Disminuir' })).toBeEnabled()
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.ni-btn'))
  })
}
ringSuite('nebulanumberinput', [
  {
    variant: 'reposo',
    targets: [
      { selector: '.ni-field', count: 1 },
      { selector: '.ni-btn', count: 2 },
    ],
  },
])
