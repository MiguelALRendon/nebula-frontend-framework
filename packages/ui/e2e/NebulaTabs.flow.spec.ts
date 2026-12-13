import { expect, test } from '@playwright/test'
import { openVariant, settled } from './helpers'

const ID = 'nebulatabs'

test(`@flow ${ID} la segunda pestaña mueve el indicador y muestra su panel`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-default`)
  const liquid = root.locator('.pt-liquid')
  await settled(liquid)
  const before = (await liquid.boundingBox())!
  await root.getByRole('tab', { name: 'Partidas' }).click()
  await expect(root.getByRole('tabpanel')).toHaveText('Partidas de la orden.')
  await settled(liquid)
  const tab = (await root.getByRole('tab', { name: 'Partidas' }).boundingBox())!
  const after = (await liquid.boundingBox())!
  expect(after.x).toBeGreaterThan(before.x)
  expect(after.x).toBeCloseTo(tab.x, 0)
})
