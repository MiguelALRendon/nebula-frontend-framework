import { expect, test } from '@playwright/test'
import { openLightbox } from './overlayOpeners'

test('@flow nebulalightbox las flechas avanzan hasta el final sin perder el foco', async ({ page }) => {
  const viewer = await openLightbox(page, 'primera')
  const count = viewer.locator('.lightbox-count')
  await expect(count).toHaveText('1 / 3')
  await page.keyboard.press('ArrowRight')
  await expect(count).toHaveText('2 / 3')
  await viewer.getByRole('button', { name: 'Imagen siguiente' }).click()
  await expect(count).toHaveText('3 / 3')
  await expect(viewer.getByRole('button', { name: 'Imagen anterior' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(count).toHaveText('3 / 3')
  await page.keyboard.press('ArrowLeft')
  await expect(count).toHaveText('2 / 3')
})

test('@flow nebulalightbox no muestra una fuente que no es imagen', async ({ page }) => {
  const viewer = await openLightbox(page, 'invalida')
  await expect(viewer.locator('img')).toHaveCount(1)
  await expect(viewer.locator('img')).toHaveAttribute('src', /^data:image\//)
  await expect(viewer.locator('.lightbox-count')).toHaveText('1 / 1')
})

test('@flow nebulalightbox el contador usa cifras tabulares centradas', async ({ page }) => {
  const count = (await openLightbox(page, 'primera')).locator('.lightbox-count')
  await expect(count).toHaveCSS('font-variant-numeric', 'tabular-nums')
  await expect(count).toHaveCSS('text-align', 'center')
})

test('@flow nebulalightbox la imagen cabe en la ventana', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 })
  const viewer = await openLightbox(page, 'primera')
  const box = (await viewer.locator('.lightbox-foot').boundingBox())!
  expect(box.y + box.height).toBeLessThanOrEqual(500)
})
