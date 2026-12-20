import { expect, test, type Locator, type Page } from '@playwright/test'
import { openVariant, settled } from './helpers'

const ID = 'ventanatextolargo'
const NARROW = { width: 320, height: 560 }

async function openWindow(page: Page, variant: string): Promise<Locator> {
  await openVariant(page, ID, `${ID}-${variant}`)
  const dialog = page.getByRole('dialog')
  await settled(dialog)
  return dialog
}

async function expectInside(page: Page, locator: Locator): Promise<void> {
  const { width, height } = page.viewportSize()!
  await settled(locator)
  const box = (await locator.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(width)
  expect(box.y).toBeGreaterThanOrEqual(0)
  expect(box.y + box.height).toBeLessThanOrEqual(height)
}

test('@layer un texto sin espacios no ensancha el dialogo a 320px', async ({ page }) => {
  await page.setViewportSize(NARROW)
  const dialog = await openWindow(page, 'dialogo')
  await expectInside(page, dialog)
  await expectInside(page, dialog.getByRole('button', { name: 'Cerrar ventana' }))
  for (const selector of ['.dh h3', '.db']) {
    expect(await dialog.locator(selector).evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0)
  }
})

test('@layer la ventana redimensionada al maximo cabe al estrechar a 320px', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  const dialog = await openWindow(page, 'flotante')
  const before = (await dialog.boundingBox())!
  if (browserName === 'chromium') {
    await page.mouse.move(before.x + before.width - 4, before.y + before.height - 4)
    await page.mouse.down()
    await page.mouse.move(1279, 799, { steps: 6 })
    await page.mouse.up()
  } else {
    await dialog.evaluate(
      (element, size) => {
        element.style.width = `${size.width}px`
        element.style.height = `${size.height}px`
      },
      { width: 1279 - before.x, height: 799 - before.y },
    )
  }
  expect((await dialog.boundingBox())!.width).toBeGreaterThan(before.width + 300)
  await page.setViewportSize(NARROW)
  await expectInside(page, dialog)
})
