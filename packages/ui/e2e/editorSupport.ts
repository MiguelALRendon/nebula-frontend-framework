import { expect, type Locator, type Page } from '@playwright/test'
import { openVariant } from './helpers'

export const RICH = 'nebularichtexteditor'
export const FLOW = 'nebulafloweditor'

export type EditorState = 'ready' | 'loading' | 'error'

export const stateOf = (variant: string): EditorState => (variant === 'cargando' ? 'loading' : variant === 'error' ? 'error' : 'ready')

export async function openRich(page: Page, variant: string, state: EditorState = stateOf(variant)): Promise<Locator> {
  const root = await openVariant(page, RICH, `${RICH}-${variant}`)
  await expect(root.locator('section.rte')).toHaveAttribute('data-state', state, { timeout: 20_000 })
  if (state === 'ready') await expect(root.locator('.ProseMirror')).toBeVisible()
  return root
}

export async function openFlow(page: Page, variant: string, state: EditorState = stateOf(variant)): Promise<Locator> {
  const root = await openVariant(page, FLOW, `${FLOW}-${variant}`)
  await expect(root.locator('section.flow')).toHaveAttribute('data-state', state, { timeout: 20_000 })
  if (state === 'ready' && variant !== 'vacio') await expect(root.locator('.vue-flow__node').first()).toBeAttached()
  return root
}

export const nodes = (root: Locator): Locator => root.locator('.vue-flow__node')
export const edges = (root: Locator): Locator => root.locator('.vue-flow__edge')

export async function focusNode(root: Locator, index: number): Promise<Locator> {
  const target = nodes(root).nth(index)
  await target.focus()
  await expect(target).toBeFocused()
  return target
}

export async function openLinkRow(root: Locator): Promise<Locator> {
  await root.getByRole('button', { name: 'Enlace' }).click()
  const row = root.locator('.link-row')
  await expect(row).toBeVisible()
  return row
}
