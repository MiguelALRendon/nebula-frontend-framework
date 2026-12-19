import { expect, type Locator, type Page } from '@playwright/test'
import { openVariant, settled } from './helpers'

export const BOARD = 'nebulawidgetboard'
export const PALETTE = 'nebulacommandpalette'

export async function openBoard(page: Page, variant: string): Promise<Locator> {
  const root = await openVariant(page, BOARD, `${BOARD}-${variant}`)
  await expect(root.locator(variant === 'vacio' ? '.empty' : '.grid')).toBeVisible()
  return root
}

export async function openPalette(page: Page, variant: string): Promise<Locator> {
  const root = await openVariant(page, PALETTE, `${PALETTE}-${variant}`)
  if (variant === 'cerrada') await root.getByRole('button', { name: 'Abrir' }).click()
  const dialog = page.getByRole('dialog', { name: variant === 'ingles' ? 'Command palette' : 'Paleta de comandos' })
  await settled(dialog)
  return dialog
}

export const overflowOf = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

export const gridBox = async (locator: Locator) => (await locator.boundingBox())!
