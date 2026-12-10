import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebularating'

test(`@flow ${ID} clic en la cuarta estrella deja cuatro rellenas`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cero`)
  await root.getByRole('radio', { name: '4 de 5' }).click()
  await expect(root.locator('.rt-step.is-on')).toHaveCount(4)
  await expect(root.locator('.rt-value')).toHaveText('4 de 5')
  await expect(root.getByTestId('event-log')).toContainText('update:4')
})

test(`@flow ${ID} Home, End y flecha derecha cambian el valor`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-parcial`)
  await root.getByRole('radio', { name: '3 de 5' }).focus()
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowRight')
  await expect(root.locator('.rt-value')).toHaveText('2 de 5')
  await page.keyboard.press('End')
  await expect(root.locator('.rt-value')).toHaveText('5 de 5')
})

test(`@flow ${ID} un segundo clic limpia y apaga las estrellas con el puntero encima`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cero`)
  await root.getByRole('radio', { name: '4 de 5' }).click()
  await root.getByRole('radio', { name: '4 de 5' }).click()
  await expect(root.locator('.rt-value')).toHaveText('Sin valoración')
  await expect(root.locator('.rt-step.is-on')).toHaveCount(0)
})
