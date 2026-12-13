import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulaanchornav'

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`@flow ${ID} el indice sigue las secciones y lleva el foco (${motion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion })
    const root = await openVariant(page, ID, `${ID}-default`)
    const current = root.locator('.an-link[aria-current="location"]')
    await expect(current).toHaveText('Datos generales')
    await page.evaluate(() => document.getElementById('entrega')!.scrollIntoView({ behavior: 'auto' }))
    await expect(current).toHaveText('Entrega')
    await expect(root.locator('.n-anchor-nav')).toBeInViewport()
    await root.getByRole('link', { name: 'Pagos' }).press('Enter')
    await expect(page.locator('#pagos')).toBeFocused()
    await expect(current).toHaveText('Pagos')
    await expect(page).toHaveURL(/#pagos$/)
  })
}

test(`@flow ${ID} la ultima seccion elegida o alcanzada queda marcada`, async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 900 })
  const root = await openVariant(page, ID, `${ID}-default`)
  const current = root.locator('.an-link[aria-current="location"]')
  await expect(current).toHaveText('Datos generales')
  await root.getByRole('link', { name: 'Historial' }).click()
  await expect(current).toHaveText('Historial')
  await page.mouse.wheel(0, -2000)
  await expect(current).toHaveText('Datos generales')
  await page.mouse.wheel(0, 4000)
  await expect(current).toHaveText('Historial')
})
