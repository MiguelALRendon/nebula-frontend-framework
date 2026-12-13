import { expect, test } from '@playwright/test'
import { MOBILE_WIDTH, openVariant } from './helpers'
import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulaquerybuilder'

browsersSuite({ storyId: ID, variants: [...VARIANTS.NebulaQueryBuilder] }, '.n-query')

test(`@browsers ${ID} el panel abierto cabe en ${MOBILE_WIDTH}px`, async ({ page }) => {
  await page.setViewportSize({ width: MOBILE_WIDTH, height: 640 })
  const root = await openVariant(page, ID, `${ID}-maxima`)
  await root.getByRole('button', { name: 'Editar consulta' }).click()
  const panel = page.getByRole('dialog', { name: 'Editar consulta' })
  await expect(panel).toBeVisible()
  const overflow = await panel.locator('.body').evaluate((element) => element.scrollWidth - element.clientWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})
