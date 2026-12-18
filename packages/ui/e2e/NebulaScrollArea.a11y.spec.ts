import { expect, test } from '@playwright/test'
import { expectFocusRing } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { contrastSuite, textOverflowSuite } from './indicatorSuites'
import { narrowSuite } from './feedbackSuites'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulascrollarea', variants: VARIANTS.NebulaScrollArea }

axeSuite(spec)
narrowSuite({ ...spec, variants: spec.variants.filter((variant) => !['horizontal', 'ambos'].includes(variant)) })
textOverflowSuite(spec)
contrastSuite(spec, [{ selector: '.row:first-of-type', kind: 'texto' }])

for (const combo of buildMatrix().filter((item) => item.density === 'comfortable' && item.motion === 'normal')) {
  test(`@a11y nebulascrollarea anillo de foco de la zona ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, spec.storyId, 'nebulascrollarea-vertical')
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.locator('.scroller'))
  })
}

for (const variant of ['horizontal', 'ambos']) {
  test(`@browsers nebulascrollarea-${variant} la página no desborda a 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openVariant(page, spec.storyId, `nebulascrollarea-${variant}`)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
  })
}

test('@a11y nebulascrollarea se desplaza con teclado', async ({ page }) => {
  const root = await openVariant(page, spec.storyId, 'nebulascrollarea-vertical')
  const scroller = root.locator('.scroller')
  await scroller.focus()
  await page.keyboard.press('PageDown')
  await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
  await page.keyboard.press('End')
  await expect.poll(() => scroller.evaluate((element) => element.scrollTop + element.clientHeight >= element.scrollHeight - 1)).toBe(true)
  await page.keyboard.press('Home')
  await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBe(0)
})
