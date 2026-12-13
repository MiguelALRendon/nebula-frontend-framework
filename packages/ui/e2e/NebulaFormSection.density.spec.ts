import { expect, test, type Locator } from '@playwright/test'
import { densityShrinksSuite, densitySuite } from './suites'
import { MOBILE_WIDTH, openVariant } from './helpers'

const spec = { storyId: 'nebulaformsection', variants: ['tres'] }

densitySuite(spec, [{ selector: '.control', count: 3 }])
densityShrinksSuite(spec, 'tres', '.n-form-section')

const columnsOf = async (fields: Locator): Promise<number> =>
  new Set(await fields.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().x))).size

for (const [variant, columns] of [
  ['una', 1],
  ['dos', 2],
  ['tres', 3],
] as const) {
  test(`@density nebulaformsection-${variant} usa ${columns} columnas a 1280px y una a ${MOBILE_WIDTH}px`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    const root = await openVariant(page, 'nebulaformsection', `nebulaformsection-${variant}`)
    await expect.poll(() => columnsOf(root.locator('.ff'))).toBe(columns)
    await page.setViewportSize({ width: MOBILE_WIDTH, height: 640 })
    await expect.poll(() => columnsOf(root.locator('.ff'))).toBe(1)
  })
}

test('@density nebulaformsection no muestra la descripción salvo que se pida', async ({ page }) => {
  const oculta = await openVariant(page, 'nebulaformsection', 'nebulaformsection-tres')
  await expect(oculta.locator('.fs-description')).toHaveCount(0)
  const visible = await openVariant(page, 'nebulaformsection', 'nebulaformsection-descripcion')
  await expect(visible.locator('.fs-description')).toBeVisible()
})
