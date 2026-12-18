import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, openVariant } from './helpers'

test('hito016-us047 (a) la zona desplazable cambia de sombra al llegar al final', async ({ page }) => {
  const root = await openVariant(page, 'nebulascrollarea', 'nebulascrollarea-vertical')
  const scroller = root.locator('.scroller')
  await expect(root.locator('.shadow.bottom.on')).toHaveCount(1)
  await expect(root.locator('.shadow.top.on')).toHaveCount(0)
  await scroller.evaluate((element) => {
    element.scrollTop = element.scrollHeight
  })
  await expect(root.locator('.shadow.top.on')).toHaveCount(1)
  await expect(root.locator('.shadow.bottom.on')).toHaveCount(0)
})

test('hito016-us047 (b) un separador vertical dentro de una pila horizontal tiene orientación y altura', async ({ page }) => {
  const root = await openVariant(page, 'nebulastack', 'nebulastack-con-separador')
  const divider = root.getByRole('separator')
  await expect(divider).toHaveAttribute('aria-orientation', 'vertical')
  const box = await divider.boundingBox()
  expect(box!.height).toBeGreaterThan(0)
})

test('hito016-us047 (c) Ctrl K pinta dos teclas', async ({ page }) => {
  const root = await openVariant(page, 'nebulakbd', 'nebulakbd-varias')
  await expect(root.locator('kbd')).toHaveCount(2)
  await expect(root.locator('kbd').first()).toBeVisible()
  await expect(root.locator('kbd').nth(1)).toBeVisible()
  await expect(root.locator('kbd [aria-hidden="true"]')).toHaveText(['Ctrl', 'K'])
})

test('hito016-us047 (d) en compacto el gap 4 de la pila se reduce', async ({ page }) => {
  const root = await openVariant(page, 'nebulastack', 'nebulastack-gap-4')
  const gaps: Record<string, number> = {}
  for (const combo of densityCombos()) {
    await applyCombo(page, combo)
    gaps[combo.density] = await root.locator('.stack').evaluate((element) => parseFloat(getComputedStyle(element).rowGap))
  }
  expect(gaps.comfortable).toBe(16)
  expect(gaps.compact).toBeLessThan(gaps.comfortable)
})

test('hito016-us047 (e) a 320 px las celdas de la rejilla no se solapan ni desbordan con texto largo', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const variant of ['nebulagrid-palabras', 'nebulagrid-largo', 'nebulastack-largo']) {
    const root = await openVariant(page, variant.slice(0, variant.indexOf('-')), variant)
    const boxes = await root
      .locator('.item')
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect()).map(({ left, right, top, bottom }) => ({ left, right, top, bottom })))
    for (const [index, a] of boxes.entries()) {
      for (const b of boxes.slice(index + 1)) {
        const apart = a.right <= b.left + 0.5 || b.right <= a.left + 0.5 || a.bottom <= b.top + 0.5 || b.bottom <= a.top + 0.5
        expect(apart, variant).toBe(true)
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), variant).toBeLessThanOrEqual(0)
  }
})
