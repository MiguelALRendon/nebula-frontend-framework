import { expect, test } from '@playwright/test'
import { dragHandle, openSheet } from './overlayOpeners'

const MOBILE = { width: 390, height: 844 }

test('@flow nebulabottomsheet en movil queda pegada abajo a todo lo ancho', async ({ page }) => {
  await page.setViewportSize(MOBILE)
  const box = (await (await openSheet(page, 'abierto')).boundingBox())!
  expect(Math.round(box.width)).toBe(MOBILE.width)
  expect(Math.round(box.y + box.height)).toBe(MOBILE.height)
})

test('@flow nebulabottomsheet en escritorio es un panel centrado sin asa', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  const sheet = await openSheet(page, 'abierto')
  const box = (await sheet.boundingBox())!
  expect(Math.abs(box.x - (1280 - box.x - box.width))).toBeLessThanOrEqual(1)
  expect(Math.abs(box.y - (800 - box.y - box.height))).toBeLessThanOrEqual(1)
  await expect(sheet.locator('.sheet-handle')).toHaveCount(0)
})

test('@flow nebulabottomsheet un arrastre corto y lento la devuelve a su sitio', async ({ page }) => {
  await page.setViewportSize(MOBILE)
  const sheet = await openSheet(page, 'abierto')
  const before = (await sheet.boundingBox())!.y
  await dragHandle(page, sheet, 0.2)
  await expect.poll(async () => (await sheet.boundingBox())!.y).toBeGreaterThan(before)
  await page.waitForTimeout(300)
  await page.mouse.up()
  await expect.poll(async () => (await sheet.boundingBox())!.y).toBe(before)
})

test('@flow nebulabottomsheet arrastrar mas del 40 % la cierra', async ({ page }) => {
  await page.setViewportSize(MOBILE)
  const sheet = await openSheet(page, 'abierto')
  await dragHandle(page, sheet, 0.6)
  await page.waitForTimeout(300)
  await page.mouse.up()
  await expect(sheet).toHaveCount(0)
})

test('@flow nebulabottomsheet un gesto rapido y corto la cierra', async ({ page }) => {
  await page.setViewportSize(MOBILE)
  const sheet = await openSheet(page, 'abierto')
  await sheet.locator('.sheet-handle').evaluate((handle) => {
    const at = (type: string, target: EventTarget, clientY: number) => target.dispatchEvent(new PointerEvent(type, { clientY, bubbles: true }))
    at('pointerdown', handle, 0)
    at('pointermove', window, 40)
    at('pointerup', window, 60)
  })
  await expect(sheet).toHaveCount(0)
})
