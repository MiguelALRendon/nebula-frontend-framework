import { expect, test, type Page } from '@playwright/test'
import { openTour } from './overlayOpeners'

const MOBILE = { width: 390, height: 844 }

async function cutCovers(page: Page, selector: string): Promise<void> {
  await expect
    .poll(async () => {
      const cut = (await page.locator('.nebula-tour-cut').boundingBox())!
      const target = (await page.locator(selector).boundingBox())!
      return Math.round(cut.y - target.y)
    })
    .toBe(-8)
}

test('@flow nebulatour resalta, avanza y Escape lo cierra devolviendo el foco', async ({ page }) => {
  const globe = await openTour(page, 'cerrado')
  await expect(globe.locator('.nebula-tour-count')).toHaveText('1 / 3')
  await expect(globe).toBeFocused()
  await cutCovers(page, '#cerrado-alta')
  await page.keyboard.press('ArrowRight')
  await expect(globe.locator('.nebula-tour-count')).toHaveText('2 / 3')
  await cutCovers(page, '#cerrado-filtros')
  await page.keyboard.press('Escape')
  await expect(globe).toHaveCount(0)
  await expect(page.getByTestId('story-root').getByRole('button', { name: 'Abrir' })).toBeFocused()
})

test('@flow nebulatour omite el paso sin elemento', async ({ page }) => {
  const globe = await openTour(page, 'ausente')
  await expect(globe.locator('h3')).toHaveText('Alta de pedidos')
  await expect(globe.locator('.nebula-tour-count')).toHaveText('2 / 4')
  await expect(globe.getByRole('button', { name: 'Anterior' })).toBeDisabled()
})

test('@flow nebulatour en movil queda anclado si cabe', async ({ page }) => {
  await page.setViewportSize(MOBILE)
  const globe = await openTour(page, 'primero')
  await expect(globe).toHaveClass(/is-anchored/)
  expect((await globe.boundingBox())!.width).toBeLessThan(MOBILE.width)
})

test('@flow nebulatour en movil pasa a pantalla completa si no cabe', async ({ page }) => {
  await page.setViewportSize(MOBILE)
  const globe = await openTour(page, 'grande')
  await expect(globe).toHaveClass(/is-full/)
  await expect.poll(async () => await globe.boundingBox()).toEqual({ x: 0, y: 0, ...MOBILE })
})

test('@flow nebulatour en un contenedor angosto que no cabe es una emergente centrada', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  const globe = await openTour(page, 'grande')
  await page.locator('.story-root').evaluate((element) => (element.style.width = '420px'))
  await page.setViewportSize({ width: 1024, height: 767 })
  await expect(globe).toHaveClass(/is-popup/)
  await expect.poll(async () => Math.round((await globe.boundingBox())!.x * 2 + (await globe.boundingBox())!.width)).toBe(1024)
})
