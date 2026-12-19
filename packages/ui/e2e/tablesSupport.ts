import { expect, type Locator, type Page } from '@playwright/test'
import { openVariant } from './helpers'

export const VIRTUAL = 'nebulavirtualtable'
export const PIVOT = 'nebulapivottable'
export const LINES = 'nebulaeditablelinegrid'

export async function openVirtual(page: Page, variant: string): Promise<Locator> {
  const root = await openVariant(page, VIRTUAL, `${VIRTUAL}-${variant}`)
  await expect(root.locator('[role="grid"]')).toBeVisible()
  return root
}

export async function openPivot(page: Page, variant: string): Promise<Locator> {
  const root = await openVariant(page, PIVOT, `${PIVOT}-${variant}`)
  await expect(root.locator(variant === 'vacio' ? '.empty' : 'table, .cards').first()).toBeVisible()
  return root
}

export async function openLines(page: Page, variant: string): Promise<Locator> {
  const root = await openVariant(page, LINES, `${LINES}-${variant}`)
  await expect(root.locator('[role="grid"]')).toBeVisible()
  return root
}

export const overflowOf = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
