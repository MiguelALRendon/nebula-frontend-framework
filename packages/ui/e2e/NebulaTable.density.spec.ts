import { expect, test } from '@playwright/test'
import { densityShrinksSuite, densitySuite } from './suites'
import { applyCombo, densityCombos, MIN_TOUCH_PX, openVariant, sizesOf } from './helpers'

densitySuite({ storyId: 'nebulatable', variants: ['seleccion'] }, [
  { selector: '[role=checkbox]', count: 4 },
  { selector: 'button.sort', count: 3 },
])
densitySuite({ storyId: 'nebulatable', variants: ['expandible'] }, [{ selector: 'button.expander', count: 3 }])
densityShrinksSuite({ storyId: 'nebulatable', variants: ['seleccion'] }, 'seleccion', 'tbody tr')

for (const combo of densityCombos()) {
  test(`@density nebulatable las tarjetas moviles conservan objetivos de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const root = await openVariant(page, 'nebulatable', 'nebulatable-movil')
    await applyCombo(page, combo)
    const sizes = await sizesOf(root.locator('button'))
    expect(sizes.length).toBeGreaterThan(9)
    for (const size of sizes) {
      expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
      expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
    }
  })
}
