import { expect, test } from '@playwright/test'
import { dragBy, openWindows } from './overlayOpeners'

const MOBILE = { width: 390, height: 844 }

test('@flow nebulawindowmanager el clic en la ventana trasera la trae al frente', async ({ page }) => {
  await openWindows(page, 'tres')
  const back = page.getByRole('dialog', { name: 'Pedido 1042' })
  await expect(back).not.toHaveAttribute('aria-current', 'true')
  await back.click({ position: { x: 30, y: 100 } })
  await expect(back).toHaveAttribute('aria-current', 'true')
  const top = await back.evaluate((element) => {
    const box = element.getBoundingClientRect()
    return element.contains(document.elementFromPoint(box.right - 60, box.bottom - 60))
  })
  expect(top).toBe(true)
})

test('@flow nebulawindowmanager la barra mueve la ventana sin sacarla del contenedor', async ({ page }) => {
  await openWindows(page, 'una')
  const win = page.getByRole('dialog', { name: 'Pedido 1042' })
  const area = (await page.locator('.winman').boundingBox())!
  await dragBy(page, win.locator('.win-move'), 100, 60)
  await expect.poll(async () => Math.round((await win.boundingBox())!.x - area.x)).toBe(100)
  await dragBy(page, win.locator('.win-move'), 2000, 2000)
  const box = (await win.boundingBox())!
  expect(box.x + box.width).toBeLessThanOrEqual(area.x + area.width + 1)
  expect(box.y + box.height).toBeLessThanOrEqual(area.y + area.height + 1)
  await dragBy(page, win.locator('.win-move'), -2000, -2000)
  await expect.poll(async () => Math.round((await win.boundingBox())!.x)).toBe(Math.round(area.x))
})

test('@flow nebulawindowmanager el asa cambia el tamaño y no baja del mínimo', async ({ page }) => {
  await openWindows(page, 'una')
  const win = page.getByRole('dialog', { name: 'Pedido 1042' })
  const grip = win.getByRole('button', { name: 'Redimensionar Pedido 1042' })
  await dragBy(page, grip, 60, 40)
  await expect.poll(async () => Math.round((await win.boundingBox())!.width)).toBe(420)
  await dragBy(page, grip, -2000, -2000)
  const box = (await win.boundingBox())!
  expect([Math.round(box.width), Math.round(box.height)]).toEqual([240, 160])
})

test('@flow nebulawindowmanager en movil ocupa la pantalla y Escape pasa a la siguiente', async ({ page }) => {
  await page.setViewportSize(MOBILE)
  await openWindows(page, 'activa')
  const front = page.getByRole('dialog', { name: 'Cliente ficticio' })
  await expect.poll(async () => await front.boundingBox()).toEqual({ x: 0, y: 0, ...MOBILE })
  await page.keyboard.press('Escape')
  await expect(front).toHaveCount(0)
  await expect(page.getByRole('dialog', { name: 'Pedido 1042' })).toHaveAttribute('aria-modal', 'true')
})

test('@flow nebulawindowmanager en un contenedor angosto la activa es una emergente centrada', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await openWindows(page, 'una')
  await page.locator('.area').evaluate((element) => (element.style.width = '400px'))
  const win = page.getByRole('dialog', { name: 'Pedido 1042' })
  await expect(win).toHaveAttribute('aria-modal', 'true')
  await expect.poll(async () => Math.round((await win.boundingBox())!.x * 2 + (await win.boundingBox())!.width)).toBe(1024)
  await expect(win.locator('.win-resize')).toHaveCount(0)
})
