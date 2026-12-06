import { expect, test, type Locator } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'

const ESTADOS = ['reposo', 'hover', 'presionado', 'foco', 'deshabilitado', 'cargando']
const REDUCED_MS = 0.01

async function longestTransitionMs(root: Locator): Promise<number> {
  return root.locator('.btn').first().evaluate((element) => {
    const durations = getComputedStyle(element).transitionDuration.split(',').map((value) => {
      const text = value.trim()
      return text.endsWith('ms') ? parseFloat(text) : parseFloat(text) * 1000
    })
    return Math.max(...durations)
  })
}

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nbutton-${estado} ${combo.id}`, async ({ page }) => {
      await page.goto(`/__sandbox.html?storyId=nbutton&variantId=nbutton-${estado}`)
      const root = page.getByTestId('story-root')
      await expect(root).toBeVisible()
      await applyCombo(page, combo)
      const longest = await longestTransitionMs(root)
      if (combo.motion === 'reduce') expect(longest).toBeLessThanOrEqual(REDUCED_MS)
      else expect(longest).toBeGreaterThan(REDUCED_MS)
      await expect(root).toHaveScreenshot(`nbutton-${estado}-${combo.id}.png`)
    })
  }
}
