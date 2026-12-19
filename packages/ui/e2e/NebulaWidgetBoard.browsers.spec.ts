import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'
import { BOARD, openBoard, overflowOf } from './interactiveSupport'
import { VARIANTS } from './variants'

const place = (root: ReturnType<typeof openBoard> extends Promise<infer T> ? T : never, id: string) =>
  root.locator(`[data-widget="${id}"]`).evaluate((element) => {
    const read = (name: string) => Number(element.style.getPropertyValue(name))
    return { x: read('--x'), y: read('--y'), w: read('--w'), h: read('--h') }
  })

for (const variant of VARIANTS.NebulaWidgetBoard) {
  test(`@browsers ${BOARD}-${variant} se dibuja sin errores`, async ({ page }) => {
    const errors = collectErrors(page)
    await openBoard(page, variant)
    expect(errors).toEqual([])
  })

  test(`@browsers ${BOARD}-${variant} no desborda a 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    const root = await openBoard(page, variant)
    expect(await overflowOf(page)).toBeLessThanOrEqual(0)
    expect(await root.locator('.board').evaluate((element) => element.getBoundingClientRect().right - window.innerWidth)).toBeLessThanOrEqual(0)
  })
}

test(`@browsers ${BOARD} en lectura un arrastre con el ratón no mueve nada`, async ({ page }) => {
  const root = await openBoard(page, 'lectura')
  const before = await place(root, 'gastos')
  const box = (await root.locator('[data-widget="gastos"]').boundingBox())!
  await page.mouse.move(box.x + 20, box.y + 20)
  await page.mouse.down()
  await page.mouse.move(box.x + 300, box.y + 200, { steps: 5 })
  await page.mouse.up()
  expect(await place(root, 'gastos')).toEqual(before)
  await expect(root.locator('.grip')).toHaveCount(0)
})

test(`@browsers ${BOARD} editar, arrastrar con ajuste a rejilla y guardar`, async ({ page }) => {
  const root = await openBoard(page, 'lectura')
  await root.getByRole('button', { name: 'Editar disposición' }).click()
  const grip = root.locator('[data-widget="ventas"] .grip')
  const box = (await grip.boundingBox())!
  const gridWidth = (await root.locator('.grid').boundingBox())!.width
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + (gridWidth / 12) * 4.2, box.y + box.height / 2, { steps: 6 })
  await page.mouse.up()
  const moved = await place(root, 'ventas')
  expect(moved.x).toBe(4)
  expect(Number.isInteger(moved.x) && Number.isInteger(moved.y)).toBe(true)
  await root.getByRole('button', { name: 'Guardar disposición' }).click()
  await expect(root.locator('.grip')).toHaveCount(0)
  expect((await place(root, 'ventas')).x).toBe(4)
})

test(`@browsers ${BOARD} cancelar restaura la disposición original`, async ({ page }) => {
  const root = await openBoard(page, 'lectura')
  const original = await place(root, 'ventas')
  await root.getByRole('button', { name: 'Editar disposición' }).click()
  await root.locator('[data-widget="ventas"]').focus()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Shift+ArrowRight')
  expect(await place(root, 'ventas')).not.toEqual(original)
  await expect(root.locator('[role="status"]')).toContainText('Ventas')
  await page.keyboard.press('Escape')
  expect(await place(root, 'ventas')).toEqual(original)
  await expect(root.locator('.grip')).toHaveCount(0)
})

test(`@browsers ${BOARD} el botón de mover produce lo mismo que la flecha y Enter guarda`, async ({ page }) => {
  const root = await openBoard(page, 'edicion')
  await root.getByRole('button', { name: 'Mover Gastos a la derecha' }).click()
  const byButton = await place(root, 'gastos')
  expect(byButton.x).toBe(5)
  await root.locator('[data-widget="gastos"]').focus()
  await page.keyboard.press('Enter')
  await expect(root.locator('.grip')).toHaveCount(0)
})

test(`@browsers ${BOARD} en móvil se apila y solo reordena con los botones`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  const root = await openBoard(page, 'edicion')
  await expect(root.locator('.board')).toHaveClass(/stacked/)
  await expect(root.locator('.grip, .resize')).toHaveCount(0)
  const widths = await root.locator('.widget').evaluateAll((items) => items.map((item) => item.getBoundingClientRect().width))
  for (const width of widths) expect(width).toBeGreaterThan(250)
  const tops = await root.locator('.widget').evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().top)))
  expect(new Set(tops).size).toBe(tops.length)
  await root.getByRole('button', { name: 'Bajar Ventas' }).click()
  const order = await root.locator('.widget .title').evaluateAll((titles) =>
    titles
      .map((title) => ({ text: title.textContent, top: title.getBoundingClientRect().top }))
      .sort((a, b) => a.top - b.top)
      .map((item) => item.text),
  )
  expect(order.indexOf('Ventas')).toBe(1)
})

test(`@browsers ${BOARD} los datos hostiles quedan dentro de la rejilla`, async ({ page }) => {
  const root = await openBoard(page, 'solapados')
  const widgets = await root
    .locator('.widget')
    .evaluateAll((items) => items.map((item) => ({ box: item.getBoundingClientRect(), id: item.getAttribute('data-widget') })))
  expect(widgets.map((item) => item.id)).toEqual(['a', 'b', 'c', 'd'])
  const grid = (await root.locator('.grid').boundingBox())!
  for (const item of widgets) {
    expect(item.box.left).toBeGreaterThanOrEqual(grid.x - 1)
    expect(item.box.right).toBeLessThanOrEqual(grid.x + grid.width + 1)
  }
  for (let first = 0; first < widgets.length; first += 1) {
    for (let second = first + 1; second < widgets.length; second += 1) {
      const a = widgets[first].box
      const b = widgets[second].box
      expect(a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1).toBe(false)
    }
  }
})
