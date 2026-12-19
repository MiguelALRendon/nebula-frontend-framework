import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'
import { openOrg, ORG } from './planningSupport'
import { VARIANTS } from './variants'

for (const variant of VARIANTS.NebulaOrgChart) {
  test(`@browsers ${ORG}-${variant} se dibuja sin errores`, async ({ page }) => {
    const errors = collectErrors(page)
    const root = await openOrg(page, variant)
    if (variant === 'tres-niveles') await expect(root.locator('[role="treeitem"]')).toHaveCount(8)
    if (variant === 'colapsado') await expect(root.locator('[role="treeitem"]')).toHaveCount(4)
    expect(errors).toEqual([])
  })

  test(`@browsers ${ORG}-${variant} no desborda a 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openOrg(page, variant)
    const excess = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(excess).toBeLessThanOrEqual(0)
    const org = await page.locator('.org').evaluate((element) => element.getBoundingClientRect().right - window.innerWidth)
    expect(org).toBeLessThanOrEqual(0)
  })
}

test(`@browsers ${ORG} el botón y las flechas expanden y contraen`, async ({ page }) => {
  const root = await openOrg(page, 'tres-niveles')
  const items = root.locator('[role="treeitem"]')
  await root.getByRole('button', { name: 'Contraer Ana Ruiz' }).click()
  await expect(items).toHaveCount(1)
  await root.getByRole('treeitem', { name: /Ana Ruiz Dirección general/ }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(items).toHaveCount(8)
  await page.keyboard.press('ArrowRight')
  await expect(root.getByRole('treeitem', { name: /Beto Soto/ })).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(root.getByRole('treeitem', { name: /Beto Soto/ })).toHaveAttribute('aria-expanded', 'false')
  await page.keyboard.press('ArrowLeft')
  await expect(root.getByRole('treeitem', { name: /Ana Ruiz/ })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(root.getByTestId('log')).toHaveText('ceo')
})

test(`@browsers ${ORG} los hermanos quedan en una fila y los hijos debajo del padre`, async ({ page }) => {
  const root = await openOrg(page, 'tres-niveles')
  const box = async (name: RegExp) => (await root.getByRole('treeitem', { name }).locator(':scope > .card').boundingBox())!
  const [ceo, cto, cfo, dev] = [await box(/Ana Ruiz/), await box(/Beto Soto/), await box(/Carla Paz/), await box(/Elena Vega/)]
  expect(cto.y).toBeGreaterThan(ceo.y + ceo.height)
  expect(Math.abs(cto.y - cfo.y)).toBeLessThan(1)
  expect(dev.y).toBeGreaterThan(cto.y + cto.height)
})

test(`@browsers ${ORG} el huérfano y el bosque se pintan como raíces`, async ({ page }) => {
  const root = await openOrg(page, 'varias-raices')
  await expect(root.locator('[role="treeitem"][aria-level="1"]')).toHaveCount(3)
})
