import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'

const ESTADOS = ['reposo', 'hover', 'presionado', 'foco', 'deshabilitado', 'cargando']
const MIN_TOUCH_PX = 24
const EXPECTED_BUTTONS = 10
const DENSITY_COMBOS = buildMatrix().filter((combo) => combo.theme === 'light' && combo.motion === 'normal')

for (const estado of ESTADOS) {
  test(`@browsers nbutton-${estado} sin errores de consola`, async ({ page }) => {
    const errors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(`/__sandbox.html?storyId=nbutton&variantId=nbutton-${estado}`)
    await expect(page.getByTestId('story-root')).toBeVisible()
    await expect(page.locator('.btn')).toHaveCount(EXPECTED_BUTTONS)
    expect(errors).toEqual([])
  })

  for (const combo of DENSITY_COMBOS) {
    test(`@browsers nbutton-${estado} altura minima ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
      await page.goto(`/__sandbox.html?storyId=nbutton&variantId=nbutton-${estado}`)
      await expect(page.getByTestId('story-root')).toBeVisible()
      await applyCombo(page, combo)
      const buttons = page.locator('.btn')
      await expect(buttons).toHaveCount(EXPECTED_BUTTONS)
      const heights = await buttons.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().height))
      expect(heights).toHaveLength(EXPECTED_BUTTONS)
      for (const height of heights) expect(height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
    })
  }
}

test('@browsers nbutton-reposo cabe en 360px sin desbordar', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await page.goto('/__sandbox.html?storyId=nbutton&variantId=nbutton-reposo')
  await expect(page.getByTestId('story-root')).toBeVisible()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(0)
  const boxes = await page.locator('.btn').evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().right))
  for (const right of boxes) expect(right).toBeLessThanOrEqual(361)
})
