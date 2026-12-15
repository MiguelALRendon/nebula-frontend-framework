import { expect, test } from '@playwright/test'
import { openVariant, settled } from './helpers'
import { openDrawer } from './overlayOpeners'

for (const [variant, edge] of [
  ['derecho', 'right'],
  ['izquierdo', 'left'],
] as const) {
  test(`@flow nebuladrawer-${variant} queda pegado al borde ${edge}`, async ({ page }) => {
    const box = (await (await openDrawer(page, variant)).boundingBox())!
    const width = page.viewportSize()!.width
    expect(Math.round(edge === 'left' ? box.x : width - box.x - box.width)).toBe(0)
  })
}

test('@flow nebuladrawer el clic en el velo cierra', async ({ page }) => {
  const drawer = await openDrawer(page, 'cerrado')
  await page.mouse.click(10, 10)
  await expect(drawer).toHaveCount(0)
})

test('@flow nebuladrawer el menu contextual queda por encima y el primer Escape lo cierra solo a él', async ({ page }) => {
  const root = await openVariant(page, 'menu-en-panel', 'menu-en-panel-reposo')
  await root.getByRole('button', { name: 'Abrir panel' }).click()
  const drawer = page.getByRole('dialog', { name: 'Detalle' })
  await settled(drawer)
  await drawer.getByText('Clic derecho aquí').click({ button: 'right' })
  const menu = page.getByRole('menu')
  await settled(menu)
  const onTop = await menu.evaluate((element) => {
    const box = element.getBoundingClientRect()
    return element.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2))
  })
  expect(onTop).toBe(true)
  await page.keyboard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(drawer).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(drawer).toHaveCount(0)
})
