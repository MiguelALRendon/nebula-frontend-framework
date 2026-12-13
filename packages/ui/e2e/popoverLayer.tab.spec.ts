import { expect, test } from '@playwright/test'
import { dialogFor, openVariant } from './helpers'

const CASOS = [
  { id: 'nebulamonthpicker', variant: 'con-valor', field: 'button.mp-field', cierra: true },
  { id: 'nebuladaterangepicker', variant: 'con-rango', field: 'button.dr-field', cierra: true },
  { id: 'nebuladatetimepicker', variant: 'con-valor', field: 'button.dt-field', cierra: true },
  { id: 'nebulatimepicker', variant: 'con-valor', field: '.tp-input', cierra: false },
]

for (const caso of CASOS) {
  test(`@tabout ${caso.id} Tab hacia adelante hasta pasar el ultimo elemento ${caso.cierra ? 'cierra la superficie y deja el foco en el campo' : 'mantiene el foco dentro de la superficie'}`, async ({
    page,
  }) => {
    const root = await openVariant(page, caso.id, `${caso.id}-${caso.variant}`)
    const field = root.locator(caso.field)
    await field.focus()
    await page.keyboard.press('ArrowDown')
    const dialog = await dialogFor(field)
    await expect(dialog).toBeVisible()
    for (let index = 0; index < 80; index += 1) {
      await page.keyboard.press('Tab')
      await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 30)))
      if (caso.cierra && (await dialog.count()) === 0) break
    }
    if (caso.cierra) {
      await expect(dialog).toHaveCount(0)
      await expect(field).toBeFocused()
    } else {
      await expect(dialog).toBeVisible()
      expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true)
    }
  })

  test(`@tabout ${caso.id} Shift+Tab desde el primer elemento ${caso.cierra ? 'tambien cierra' : 'sigue dentro'}`, async ({ page }) => {
    const root = await openVariant(page, caso.id, `${caso.id}-${caso.variant}`)
    const field = root.locator(caso.field)
    await field.focus()
    await page.keyboard.press('ArrowDown')
    const dialog = await dialogFor(field)
    await expect(dialog).toBeVisible()
    for (let index = 0; index < 80; index += 1) {
      await page.keyboard.press('Shift+Tab')
      await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 30)))
      if (caso.cierra && (await dialog.count()) === 0) break
    }
    if (caso.cierra) {
      await expect(dialog).toHaveCount(0)
      await expect(field).toBeFocused()
    } else await expect(dialog).toBeVisible()
  })
}

for (const caso of CASOS) {
  test(`@tabout ${caso.id} un clic en el campo con la superficie abierta la deja cerrada`, async ({ page }) => {
    const root = await openVariant(page, caso.id, `${caso.id}-${caso.variant}`)
    const opener = caso.id === 'nebulatimepicker' ? root.locator('.tp-open') : root.locator(caso.field)
    await opener.click()
    const dialog = await dialogFor(root.locator(caso.field))
    await expect(dialog).toBeVisible()
    await opener.click()
    await expect(dialog).toHaveCount(0)
    await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 60)))
    await expect(dialog).toHaveCount(0)
  })
}
