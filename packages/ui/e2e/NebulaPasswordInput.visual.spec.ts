import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { longestTransitionMs, openVariant, perform, REDUCED_MS, type Gesture } from './helpers'

const ESTADOS = ['oculta', 'visible', 'nivel-0', 'nivel-1', 'nivel-2', 'nivel-3', 'nivel-4', 'vacio', 'hover', 'presionado', 'foco', 'deshabilitado']
const GESTOS: Record<string, [Gesture, string]> = {'visible': ['click', '.pw-eye'], 'presionado': ['press', '.pw-eye'], 'hover': ['hover', '.pw-eye'], 'foco': ['focus', '']}

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulapasswordinput-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulapasswordinput', `nebulapasswordinput-${estado}`)
      await applyCombo(page, combo)
      const longest = await longestTransitionMs(root.locator('.pw-eye'))
      if (combo.motion === 'reduce') expect(longest).toBeLessThanOrEqual(REDUCED_MS)
      else expect(longest).toBeGreaterThan(REDUCED_MS)
      const [gesture, target] = GESTOS[estado] ?? ['none', '']
      await perform(page, root, target, gesture)
      await expect(root).toHaveScreenshot(`nebulapasswordinput-${estado}-${combo.id}.png`)
    })
  }
}
