import { expect, test } from '@playwright/test'

for (const [width, height] of [
  [320, 640],
  [414, 800],
] as const) {
  test(`el panel de notificaciones cabe a ${width}x${height} y se recorre hasta el fondo`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.getByRole('button', { name: 'Notificaciones' }).click()
    const panel = page.getByRole('dialog', { name: 'Notificaciones' })
    await expect(panel).toBeVisible()
    await expect
      .poll(async () => {
        const box = (await panel.boundingBox())!
        return box.x >= 0 && box.x + box.width <= width && box.y + box.height <= height
      })
      .toBe(true)
    const last = panel.getByRole('listitem').last()
    await last.scrollIntoViewIfNeeded()
    const box = (await last.boundingBox())!
    expect(box.y + box.height).toBeLessThanOrEqual(height)
  })
}

test('arrastrar al borde desplaza el tablero hasta la última columna', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Abrir navegación' }).click()
  await page
    .getByRole('button', { name: 'Tareas', exact: true })
    .or(page.getByRole('treeitem', { name: 'Tareas' }))
    .first()
    .click()
  const board = page.locator('.board')
  const columns = board.locator('[data-column]')
  const card = columns.first().locator('.tc').first()
  const title = await card.locator('.tt').innerText()
  const grip = card.locator('[data-drag-handle]')
  await grip.scrollIntoViewIfNeeded()
  const start = (await grip.boundingBox())!
  const area = (await board.boundingBox())!
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2)
  await page.mouse.down()
  await page.mouse.move(area.x + area.width - 12, start.y + 4, { steps: 8 })
  await expect.poll(() => board.evaluate((element) => element.scrollWidth - element.clientWidth - element.scrollLeft), { timeout: 8000 }).toBeLessThanOrEqual(2)
  await page.mouse.up()
  await expect(columns.last().locator('.tt', { hasText: title })).toHaveCount(1)
})

test('la campana distingue lo no leído y marcar todo no genera avisos nuevos', async ({ page }) => {
  await page.goto('/')
  const bell = page.getByRole('button', { name: 'Abrir notificaciones' })
  const bubble = page.locator('.center .bubble')
  await expect(bubble).toHaveText('2')
  await bell.click()
  const panel = page.getByRole('dialog', { name: 'Notificaciones' })
  await expect(panel.locator('li.unread')).toHaveCount(2)
  await panel.getByRole('button', { name: 'Marcar todo como leído' }).click()
  await expect(page.getByText('Todo al día')).toBeVisible()
  await expect(bubble).toHaveCount(0)
  await expect(panel.getByRole('listitem')).toHaveCount(6)
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expect(bell).toBeFocused()
})
