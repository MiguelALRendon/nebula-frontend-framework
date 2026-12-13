import { expect, test } from '@playwright/test'
import { expectContrast } from './a11y-checks'
import { applyCombo, buildMatrix, MOBILE_WIDTH, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebuladescriptionlist'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaDescriptionList })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de etiquetas y valores ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-tres`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('dt'), 'texto', 6)
    await expectContrast(page, root.locator('dd'), 'texto', 6)
  })
}

test(`@a11y ${ID} tres columnas en escritorio y una en movil`, async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  const root = await openVariant(page, ID, `${ID}-tres`)
  const lefts = () => root.locator('.dl-pair').evaluateAll((pairs) => new Set(pairs.map((pair) => Math.round(pair.getBoundingClientRect().left))).size)
  expect(await lefts()).toBe(3)
  await page.setViewportSize({ width: MOBILE_WIDTH, height: 720 })
  await expect.poll(lefts).toBe(1)
})
