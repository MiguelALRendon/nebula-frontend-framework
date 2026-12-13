import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'
import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulalistitem', variants: [...VARIANTS.NebulaListItem] }, '.story-title')

test('@browsers nebulalistitem un meta sin espacios no desborda', async ({ page }) => {
  const root = await openVariant(page, 'nebulalistitem', 'nebulalistitem-completa')
  const overflow = await root.locator('.n-list-item').evaluate((row) => {
    row.querySelector('.li-meta')!.textContent = 'x'.repeat(200)
    return row.scrollWidth - row.clientWidth
  })
  expect(overflow).toBeLessThanOrEqual(0)
})
