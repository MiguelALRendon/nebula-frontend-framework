import { expect, test, type Locator, type Page } from '@playwright/test'
import { openVariant, settled } from './helpers'

const ID = 'nebulalayers'

async function openWindow(page: Page): Promise<Locator> {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  await root.getByRole('button', { name: 'Abrir ventana' }).click()
  const dialog = page.getByRole('dialog', { name: 'Capas' })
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

const dropdowns = [
  { name: 'select', trigger: /Opción/, layer: (page: Page) => page.getByRole('listbox') },
  { name: 'calendario', trigger: /Fecha/, layer: (page: Page) => page.getByRole('dialog', { name: /^Calendario/ }) },
]

for (const { name, trigger, layer } of dropdowns) {
  test(`@flow ${ID} ${name} queda sobre la ventana y el primer Escape lo cierra solo a él`, async ({ page }) => {
    const dialog = await openWindow(page)
    const button = dialog.getByRole('button', { name: trigger })
    await button.click()
    expect(await onTop(layer(page))).toBe(true)
    await page.keyboard.press('Escape')
    await expect(layer(page)).toHaveCount(0)
    await expect(button).toBeFocused()
    await expect(dialog).toBeVisible()
  })
}

test(`@flow ${ID} el menu contextual queda sobre la ventana y Escape lo cierra antes que a ella`, async ({ page }) => {
  const dialog = await openWindow(page)
  await dialog.getByTestId('area').click({ button: 'right' })
  const menu = page.getByRole('menu')
  expect(await onTop(menu)).toBe(true)
  await page.keyboard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Abrir ventana' })).toBeFocused()
})

test(`@flow ${ID} un aviso se ve sobre la ventana y no consume Escape`, async ({ page }) => {
  const dialog = await openWindow(page)
  await dialog.getByRole('button', { name: 'Avisar' }).click()
  const toast = page.getByRole('status').filter({ hasText: 'Sobre la ventana' })
  await expect.poll(() => onTop(toast)).toBe(true)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(toast).toBeVisible()
})

test(`@flow ${ID} la confirmacion cubre el panel de la ventana y Escape la cierra solo a ella`, async ({ page }) => {
  const dialog = await openWindow(page)
  await dialog.getByRole('button', { name: 'Confirmar' }).click()
  const confirmation = page.getByRole('dialog', { name: '¿Continuar?' })
  expect(await onTop(confirmation)).toBe(true)
  const panel = (await dialog.getByRole('heading', { name: 'Capas' }).boundingBox())!
  const covered = await page.evaluate(
    ([x, y]) => !document.elementFromPoint(x, y)?.closest('[aria-label="Capas"]'),
    [panel.x + panel.width / 2, panel.y + panel.height / 2],
  )
  expect(covered).toBe(true)
  await page.keyboard.press('Escape')
  await expect(confirmation).toHaveCount(0)
  await expect(page.getByTestId('answer')).toHaveText('false')
  await expect(dialog).toBeVisible()
})
