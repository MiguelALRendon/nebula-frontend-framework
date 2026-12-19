import { expect, type Locator, type Page } from '@playwright/test'
import { openVariant } from './helpers'

export const GANTT = 'nebulaganttchart'

export type GanttState = 'ready' | 'loading' | 'error'

export const stateOf = (variant: string): GanttState => (variant === 'cargando' ? 'loading' : variant === 'error' ? 'error' : 'ready')

export async function openGantt(page: Page, variant: string, state: GanttState = stateOf(variant)): Promise<Locator> {
  const root = await openVariant(page, GANTT, `${GANTT}-${variant}`)
  await expect(root.locator('section.gantt')).toHaveAttribute('data-state', state, { timeout: 20_000 })
  if (state === 'ready' && variant !== 'vacio') await expect(root.locator('.bar-wrapper').first()).toBeAttached()
  return root
}

export const bars = (root: Locator): Locator => root.locator('.bar-wrapper')

export async function selectBar(root: Locator, index: number): Promise<void> {
  await bars(root).nth(index).focus()
  await bars(root).nth(index).press('Enter')
  await expect(root.locator('.panel')).toBeVisible()
}
