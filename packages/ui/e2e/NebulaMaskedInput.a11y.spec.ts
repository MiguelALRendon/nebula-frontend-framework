import { expect, test } from '@playwright/test'
import { ringSuite } from './suites'
import { axeSuite } from './suites'
import { expectContrast, expectFieldRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'

const ID = 'nebulamaskedinput'
const VARIANTS = ['vacio', 'parcial', 'invalido', 'clabe-invalida', 'completo', 'hover', 'presionado', 'foco', 'deshabilitado']

axeSuite({ storyId: ID, variants: VARIANTS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de etiqueta, texto y ayuda ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-parcial`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.mi-label'), 'texto', 1)
    await expectContrast(page, root.locator('.mi-hint'), 'texto', 1)
    await expectContrast(page, root.locator('.mi-input'), 'texto', 1)
  })

  test(`@a11y ${ID} contraste del aviso y de los iconos de estado ${combo.id}`, async ({ page }) => {
    const bad = await openVariant(page, ID, `${ID}-invalido`)
    await applyCombo(page, combo)
    await expectContrast(page, bad.locator('.mi-msg'), 'texto', 1)
    await expectContrast(page, bad.locator('.mi-msg .n-icon'), 'icono', 1)
    const good = await openVariant(page, ID, `${ID}-completo`)
    await applyCombo(page, combo)
    await expectContrast(page, good.locator('.mi-okmsg'), 'texto', 1)
    await expectContrast(page, good.locator('.mi-ok'), 'icono', 1)
    await expect(good.getByRole('status')).toHaveText('Formato válido')
  })

  test(`@a11y ${ID} Tab enfoca el campo con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-vacio`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFieldRing(page, root.locator('.mi-input'), root.locator('.mi-field'))
  })
}

test(`@a11y ${ID} escribir 5512345678 muestra 551-234-5678`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await page.keyboard.press('Tab')
  await page.keyboard.type('5512345678')
  await expect(root.locator('.mi-input')).toHaveValue('551-234-5678')
})

test(`@a11y ${ID} una CLABE con digito incorrecto se anuncia con aria-invalid y texto`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-clabe-invalida`)
  const input = root.locator('.mi-input')
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  const alert = root.getByRole('alert')
  await expect(alert).toHaveText('El dígito verificador no coincide.')
  expect(((await input.getAttribute('aria-describedby')) ?? '').split(' ')).toContain((await alert.getAttribute('id')) ?? '')
})

test(`@a11y ${ID} un telefono incompleto avisa al salir del campo`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await page.keyboard.press('Tab')
  await page.keyboard.type('55')
  await page.keyboard.press('Tab')
  await expect(root.getByRole('alert')).toHaveText('Completa el formato.')
})

test(`@a11y ${ID} el campo deshabilitado no recibe foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(root.locator('.mi-input')).not.toBeFocused()
})

test(`@a11y ${ID} el nombre accesible es la etiqueta`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await expect(root.locator('.mi-input')).toHaveAccessibleName('Teléfono')
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-vacio`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.mi-field, .mi-input'))
  })
}
ringSuite('nebulamaskedinput', [{ variant: 'parcial', targets: [{ selector: '.mi-field', count: 1 }] }])
