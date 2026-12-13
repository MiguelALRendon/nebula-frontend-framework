import { expect, test } from '@playwright/test'
import { expectLongLabelFits, openVariant, placeAtBottom, settled } from './helpers'

const ID = 'nebulasplitbutton'

test(`@flow ${ID} la principal actua y el chevron abre sin dispararla`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const events = root.getByTestId('events')
  await root.getByRole('button', { name: 'Más opciones' }).click()
  await expect(page.getByRole('menu')).toBeVisible()
  await expect(events).toHaveText('')
  await page.getByRole('menuitem', { name: 'Archivar' }).click()
  await expect(events).toHaveText('archivar')
  await root.getByRole('button', { name: 'Guardar', exact: true }).click()
  await expect(events).toHaveText('guardar')
})

test(`@flow ${ID} al pie de la ventana abre sin tapar el disparador y un doble clic no ejecuta nada`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const trigger = root.getByRole('button', { name: 'Más opciones' })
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
  await expectLongLabelFits(root.locator('.sb-main'), 320)
})
