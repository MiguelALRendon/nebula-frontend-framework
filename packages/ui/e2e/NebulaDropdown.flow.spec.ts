import { expect, test } from '@playwright/test'
import { expectLongLabelFits, openVariant, placeAtBottom, settled } from './helpers'

const ID = 'nebuladropdown'

test(`@flow ${ID} abre bajo el boton y se cierra al hacer scroll`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const trigger = root.getByRole('button', { name: 'Acciones' })
  await trigger.click()
  const menu = page.getByRole('menu')
  await settled(menu)
  const button = (await trigger.boundingBox())!
  expect((await menu.boundingBox())!.y).toBeGreaterThanOrEqual(button.y + button.height)
  await page.evaluate(() => window.dispatchEvent(new Event('scroll')))
  await expect(menu).toHaveCount(0)
  await expect(trigger).toBeFocused()
})

test(`@flow ${ID} al pie de la ventana abre sin tapar el disparador y un doble clic no ejecuta nada`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const trigger = root.getByRole('button', { name: 'Acciones' })
  await placeAtBottom(page, root, trigger)
  await trigger.dblclick()
  await expect(page.getByRole('menu')).toHaveCount(0)
  await expect(root.getByTestId('events')).toHaveText('')
  await trigger.click()
  const menu = page.getByRole('menu')
  await settled(menu)
  const button = (await trigger.boundingBox())!
  const bottom = async () => {
    const box = (await menu.boundingBox())!
    return box.y + box.height
  }
  await expect.poll(bottom).toBeLessThanOrEqual(button.y)
  expect((await menu.boundingBox())!.y).toBeGreaterThanOrEqual(0)
})

test(`@flow ${ID} una etiqueta larga sin espacios cabe a 320px`, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  const root = await openVariant(page, ID, `${ID}-reposo`)
  await expectLongLabelFits(root.locator('.n-dropdown'), 320)
})
