import { expect, test, type Locator, type Page } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, openVariant, settled } from './helpers'

const ID = 'superposicion'

async function openWindow(page: Page): Promise<Locator> {
  const root = await openVariant(page, ID, `${ID}-modal`)
  await root.getByRole('button', { name: 'Abrir ventana' }).click()
  const dialog = page.getByRole('dialog', { name: 'Ventana' })
  await settled(dialog)
  return dialog
}

async function onTop(layer: Locator): Promise<boolean> {
  await settled(layer)
  return layer.evaluate((element) => {
    const box = element.getBoundingClientRect()
    return element.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2))
  })
}

const layers = [
  { name: 'select', open: (dialog: Locator) => dialog.getByRole('button', { name: 'Opción' }), layer: (page: Page) => page.getByRole('listbox') },
  {
    name: 'calendario',
    open: (dialog: Locator) => dialog.getByRole('button', { name: 'Fecha' }),
    layer: (page: Page) => page.getByRole('dialog', { name: /^Calendario/ }),
  },
  { name: 'menu', open: (dialog: Locator) => dialog.getByRole('button', { name: 'Menú' }), layer: (page: Page) => page.getByRole('menu') },
]

for (const { name, open, layer } of layers) {
  test(`@layer ${name} dentro de la ventana queda encima y Escape solo lo cierra a él`, async ({ page }) => {
    const dialog = await openWindow(page)
    await open(dialog).click()
    expect(await onTop(layer(page))).toBe(true)
    await page.keyboard.press('Escape')
    await expect(layer(page)).toHaveCount(0)
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  })
}

test('@layer de dos ventanas apiladas Escape cierra solo la de encima', async ({ page }) => {
  const dialog = await openWindow(page)
  await dialog.getByRole('button', { name: 'Apilar' }).click()
  const upper = page.getByRole('dialog', { name: 'Encima' })
  expect(await onTop(upper)).toBe(true)
  await page.keyboard.press('Escape')
  await expect(upper).toHaveCount(0)
  await expect(dialog).toBeVisible()
})

test('@layer un clic en el título o en un hueco no deja salir el foco de la ventana', async ({ page }) => {
  const dialog = await openWindow(page)
  const inside = () => dialog.evaluate((element) => element.contains(document.activeElement))
  await dialog.getByRole('heading', { name: 'Ventana' }).click()
  expect(await inside()).toBe(true)
  for (let step = 0; step < 8; step++) {
    await page.keyboard.press('Shift+Tab')
    expect(await inside()).toBe(true)
  }
  const box = (await dialog.boundingBox())!
  await page.mouse.click(box.x + 6, box.y + box.height - 6)
  expect(await inside()).toBe(true)
  await page.keyboard.press('Shift+Tab')
  expect(await inside()).toBe(true)
  await expect(page.getByTestId('story-root').getByRole('button', { name: 'Fondo 0' })).toHaveCount(1)
})

test('@layer un día deshabilitado no deja el calendario sin teclado', async ({ page }) => {
  const dialog = await openWindow(page)
  await dialog.getByRole('button', { name: 'Fecha' }).click()
  const calendar = page.getByRole('dialog', { name: /^Calendario/ })
  await settled(calendar)
  await calendar.locator('.cg-day.is-off').first().click({ force: true })
  await page.keyboard.press('PageDown')
  expect(await calendar.evaluate((element) => element.contains(document.activeElement))).toBe(true)
  await page.keyboard.press('Escape')
  await expect(calendar).toHaveCount(0)
  await expect(dialog).toBeVisible()
})

test('@layer una ventana montada ya abierta toma el foco y se cierra con Escape', async ({ page }) => {
  await openVariant(page, ID, `${ID}-montado`)
  const dialog = page.getByRole('dialog', { name: 'Montada' })
  await settled(dialog)
  await expect.poll(() => dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})

test('@layer una ventana arrastrada vuelve a la vista al encoger el viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const root = await openVariant(page, ID, `${ID}-flotante`)
  await root.getByRole('button', { name: 'Abrir flotante' }).click()
  const dialog = page.getByRole('dialog', { name: 'Flotante' })
  await settled(dialog)
  const title = dialog.getByRole('heading', { name: 'Flotante' })
  const start = (await title.boundingBox())!
  await page.mouse.move(start.x + 5, start.y + 5)
  await page.mouse.down()
  await page.mouse.move(1430, 890, { steps: 5 })
  await page.mouse.up()
  await page.setViewportSize({ width: 800, height: 600 })
  await expect.poll(async () => (await dialog.locator('.dh').boundingBox())!.x).toBeLessThanOrEqual(800 - 48)
  const header = (await dialog.locator('.dh').boundingBox())!
  expect(header.y).toBeLessThanOrEqual(600 - 48)
  expect(header.y).toBeGreaterThanOrEqual(0)
})

const NARROW = 320

const narrowLayers = [
  { name: 'select', field: /^Opción/, layer: (page: Page) => page.getByRole('listbox'), targets: '[role=option]' },
  { name: 'fecha y hora', field: /^Entrega/, layer: (page: Page) => page.getByRole('dialog'), targets: '.cg-day, .cg-head button, .tc-opt' },
  { name: 'rango', field: /^Periodo/, layer: (page: Page) => page.getByRole('dialog'), targets: '.cg-day, .cg-head button, .dr-shortcuts button' },
]

for (const { name, field, layer, targets } of narrowLayers) {
  for (const combo of densityCombos()) {
    test(`@layer ${name} cabe a ${NARROW}px en ${combo.density} sin bajar de ${MIN_TOUCH_PX}px`, async ({ page }) => {
      await page.setViewportSize({ width: NARROW, height: 640 })
      const root = await openVariant(page, ID, `${ID}-angosto`)
      await applyCombo(page, combo)
      await root.getByRole(name === 'select' ? 'button' : 'combobox', { name: field }).click()
      const open = layer(page)
      await settled(open)
      const measured = await open.evaluate((element, selector) => {
        const box = element.getBoundingClientRect()
        const found = [...element.querySelectorAll(selector)].map((target) => target.getBoundingClientRect())
        return {
          left: box.left,
          right: box.right,
          overflow: element.scrollWidth - element.clientWidth,
          count: found.length,
          smallest: Math.min(...found.map((rect) => Math.min(rect.width, rect.height))),
          outside: found.filter((rect) => rect.left < box.left || rect.right > box.right).length,
        }
      }, targets)
      expect(measured.left).toBeGreaterThanOrEqual(0)
      expect(measured.right).toBeLessThanOrEqual(NARROW)
      expect(measured.overflow).toBeLessThanOrEqual(0)
      expect(measured.count).toBeGreaterThan(0)
      expect(measured.smallest).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
      expect(measured.outside).toBe(0)
    })
  }
}
