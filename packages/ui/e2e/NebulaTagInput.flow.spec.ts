import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulataginput'

test(`@flow ${ID} escribir con Enter, pegar tres y rechazar la duplicada`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  const input = root.locator('.tg-input')
  await input.click()
  await page.keyboard.type('uno')
  await page.keyboard.press('Enter')
  await expect(root.locator('.tag-chip-text')).toHaveText(['uno'])
  await input.evaluate((element) => {
    const event = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'clipboardData', { value: { getData: () => 'a, b, c' } })
    element.dispatchEvent(event)
  })
  await expect(root.locator('.tag-chip-text')).toHaveText(['uno', 'a', 'b', 'c'])
  await page.keyboard.type('uno')
  await page.keyboard.press('Enter')
  await expect(root.locator('.tg-note.is-error')).toContainText('La etiqueta ya existe.')
  await expect(root.getByTestId('event-log')).toContainText('invalid:uno:duplicate')
})

test(`@flow ${ID} solo con teclado se agrega y se quita`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await page.keyboard.press('Tab')
  await page.keyboard.type('dos')
  await page.keyboard.press('Enter')
  await expect(root.locator('.tag-chip-text')).toHaveText(['dos'])
  await page.keyboard.press('Backspace')
  await expect(root.locator('.tag-chip')).toHaveCount(0)
})

test(`@flow ${ID} agregar y quitar se anuncian en la region viva`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await root.locator('.tg-input').fill('uno')
  await root.locator('.tg-input').press('Enter')
  await expect(root.locator('.tg-live')).toHaveText('Agregado: uno')
  await root.getByRole('button', { name: 'Quitar uno' }).click()
  await expect(root.locator('.tg-live')).toHaveText('Quitado: uno')
})
