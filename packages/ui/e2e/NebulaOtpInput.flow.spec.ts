import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulaotpinput'

test(`@flow ${ID} escribir 482913 avanza el foco y emite complete`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await root.getByRole('textbox', { name: 'Dígito 1 de 6' }).click()
  await page.keyboard.type('482913')
  await expect(root.getByRole('textbox', { name: 'Dígito 6 de 6' })).toHaveValue('3')
  await expect(root.getByTestId('event-log')).toContainText('complete:482913')
})

test(`@flow ${ID} pegar 482 913 en la primera casilla llena las seis`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await root.getByRole('textbox', { name: 'Dígito 1 de 6' }).evaluate((element) => {
    const event = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'clipboardData', { value: { getData: () => '482 913' } })
    element.dispatchEvent(event)
  })
  await expect(root.locator('.otp-cell').nth(5)).toHaveValue('3')
  await expect(root.getByTestId('event-log')).toContainText('complete:482913')
})

test(`@flow ${ID} con error se ven el icono y el texto`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-error`)
  await expect(root.locator('.otp-note .n-icon')).toBeVisible()
  await expect(root.locator('.otp-note')).toContainText('El código no es válido.')
})

test(`@flow ${ID} pegar un código completo en la tercera casilla lo reemplaza todo`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-parcial`)
  await root
    .locator('.otp-cell')
    .nth(2)
    .evaluate((element) => {
      const event = new Event('paste', { bubbles: true, cancelable: true })
      Object.defineProperty(event, 'clipboardData', { value: { getData: () => '654321' } })
      element.dispatchEvent(event)
    })
  await expect(root.getByTestId('event-log')).toContainText('complete:654321')
  await expect(root.locator('.otp-cell').nth(0)).toHaveValue('6')
})
