import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { longestTransitionMs, openVariant, perform, REDUCED_MS, type Gesture } from './helpers'

const ESTADOS = ['reposo', 'hover', 'presionado', 'foco', 'deshabilitado', 'con-marcas', 'en-el-limite']
const GESTOS: Record<string, Gesture> = {'hover': 'hover', 'presionado': 'press', 'foco': 'focus'}

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaslider-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaslider', `nebulaslider-${estado}`)
      await applyCombo(page, combo)
      const longest = await longestTransitionMs(root.locator('.sl-thumb'))
      if (combo.motion === 'reduce') expect(longest).toBeLessThanOrEqual(REDUCED_MS)
      else expect(longest).toBeGreaterThan(REDUCED_MS)
      await perform(page, root, '.sl-thumb', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulaslider-${estado}-${combo.id}.png`)
    })
  }
}
