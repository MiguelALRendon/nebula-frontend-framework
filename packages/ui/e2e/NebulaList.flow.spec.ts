import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulalist'

test(`@flow ${ID} dos filas quedan marcadas con el puntero`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-multiple`)
  const options = root.getByRole('option')
  await options.nth(0).click()
  await options.nth(1).click()
  await expect(root.locator('[aria-selected="true"]')).toHaveCount(2)
})
