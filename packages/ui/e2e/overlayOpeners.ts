import type { Locator, Page } from '@playwright/test'
import { openVariant, settled } from './helpers'

export async function openDrawer(page: Page, variant: string): Promise<Locator> {
  const root = await openVariant(page, 'nebuladrawer', `nebuladrawer-${variant}`)
  if (variant === 'cerrado') await root.getByRole('button', { name: 'Abrir' }).click()
  const drawer = page.getByRole('dialog', { name: 'Detalle del registro' })
  await settled(drawer)
  return drawer
}

export async function openPopover(page: Page, variant: string): Promise<Locator> {
  const root = await openVariant(page, 'nebulapopover', `nebulapopover-${variant}`)
  if (variant === 'cerrado' || variant === 'volteado') await root.getByRole('button', { name: 'Ver detalle' }).click()
  const popover = page.getByRole('dialog', { name: 'Contenido emergente' })
  await settled(popover)
  return popover
}

export async function openContextMenu(page: Page): Promise<Locator> {
  const root = await openVariant(page, 'nebulacontextmenu', 'nebulacontextmenu-con-items')
  await root.locator('.area').click({ button: 'right' })
  const menu = page.getByRole('menu')
  await settled(menu)
  return menu
}

async function openDialog(page: Page, story: string, variant: string, name: string): Promise<Locator> {
  const root = await openVariant(page, story, `${story}-${variant}`)
  if (variant === 'cerrado') await root.getByRole('button', { name: 'Abrir' }).click()
  const dialog = page.getByRole('dialog', { name })
  await settled(dialog)
  return dialog
}

export const openSheet = (page: Page, variant: string): Promise<Locator> => openDialog(page, 'nebulabottomsheet', variant, 'Opciones del pedido')
export const openLightbox = (page: Page, variant: string): Promise<Locator> => openDialog(page, 'nebulalightbox', variant, 'Visor de imágenes')
export const openHotkeys = (page: Page, variant: string): Promise<Locator> => openDialog(page, 'nebulahotkeyshelp', variant, 'Atajos de teclado')

export async function openWindows(page: Page, variant: string): Promise<Locator> {
  const root = await openVariant(page, 'nebulawindowmanager', `nebulawindowmanager-${variant}`)
  const windows = page.locator('.win')
  if (variant !== 'vacio') await settled(windows.last())
  return root
}

export async function openTour(page: Page, variant: string): Promise<Locator> {
  const root = await openVariant(page, 'nebulatour', `nebulatour-${variant}`)
  if (variant === 'cerrado') await root.getByRole('button', { name: 'Abrir' }).click()
  const globe = page.locator('.nebula-tour-globe')
  await settled(globe)
  return globe
}

export async function dragBy(page: Page, target: Locator, dx: number, dy: number): Promise<void> {
  const box = (await target.boundingBox())!
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + dx, y + dy, { steps: 4 })
  await page.mouse.up()
}

export async function dragHandle(page: Page, sheet: Locator, fraction: number): Promise<void> {
  const handle = (await sheet.locator('.sheet-handle').boundingBox())!
  const height = (await sheet.boundingBox())!.height
  const x = handle.x + handle.width / 2
  const y = handle.y + handle.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y + height * fraction, { steps: 4 })
}
