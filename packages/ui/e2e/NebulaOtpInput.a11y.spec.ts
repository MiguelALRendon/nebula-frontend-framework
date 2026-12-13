import { expect, test } from '@playwright/test'
import { axeSuite, ringSuite } from './suites'
import { expectContrast, expectFieldRing } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulaotpinput'
const VARIANTES: readonly string[] = VARIANTS.NebulaOtpInput

axeSuite({ storyId: ID, variants: VARIANTES })
ringSuite(ID, [
  { variant: 'parcial', targets: [{ selector: '.otp-box', count: 6 }] },
  { variant: 'error', targets: [{ selector: '.otp-box', count: 6 }] },
])

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de etiqueta, dígitos y error ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-error`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.otp-label'), 'texto', 1)
    await expectContrast(page, root.locator('.otp-cell'), 'texto', 6)
    await expectContrast(page, root.locator('.otp-note span'), 'texto', 1)
    await expectContrast(page, root.locator('.otp-note .n-icon'), 'icono', 1)
  })

  test(`@a11y ${ID} Tab enfoca la primera casilla con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-vacio`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFieldRing(page, root.getByRole('textbox', { name: 'Dígito 1 de 6' }), root.locator('.otp-box').first())
  })
}

test(`@a11y ${ID} escribir avanza, Backspace retrocede y las flechas mueven el foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await page.keyboard.press('Tab')
  await page.keyboard.type('48')
  await expect(root.getByRole('textbox', { name: 'Dígito 3 de 6' })).toBeFocused()
  await page.keyboard.press('Backspace')
  await expect(root.getByRole('textbox', { name: 'Dígito 2 de 6' })).toBeFocused()
  await expect(root.getByRole('textbox', { name: 'Dígito 2 de 6' })).toHaveValue('')
  await page.keyboard.press('ArrowLeft')
  await expect(root.getByRole('textbox', { name: 'Dígito 1 de 6' })).toBeFocused()
})

test(`@a11y ${ID} con error el grupo se describe por la alerta`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-error`)
  const alert = root.getByRole('alert')
  await expect(alert).toContainText('El código no es válido.')
  await expect(root.getByRole('group')).toHaveAttribute('aria-describedby', (await alert.getAttribute('id'))!)
  await expect(root.getByRole('textbox', { name: 'Dígito 1 de 6' })).toHaveAttribute('aria-invalid', 'true')
})

test(`@a11y ${ID} el campo deshabilitado no recibe foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(root.locator('.otp-cell:focus')).toHaveCount(0)
})

for (const variant of ['vacio', 'parcial', 'completo']) {
  test(`@a11y ${ID}-${variant} Tab y Shift+Tab salen del grupo de casillas`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-${variant}`)
    await root.evaluate((element) => {
      for (const [id, place] of [
        ['antes', 'afterbegin'],
        ['despues', 'beforeend'],
      ] as const) {
        const button = document.createElement('button')
        button.id = id
        button.textContent = id
        element.insertAdjacentElement(place, button)
      }
    })
    await page.locator('#antes').focus()
    for (let index = 0; index < 7; index += 1) await page.keyboard.press('Tab')
    await expect(page.locator('#despues')).toBeFocused()
    for (let index = 0; index < 7; index += 1) await page.keyboard.press('Shift+Tab')
    await expect(page.locator('#antes')).toBeFocused()
  })
}
