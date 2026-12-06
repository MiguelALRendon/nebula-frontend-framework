import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { longestTransitionMs, openVariant, perform, REDUCED_MS, type Gesture } from './helpers'

const ESTADOS = ['reposo', 'parcial', 'completo', 'hover', 'presionado', 'foco', 'opcion-deshabilitada', 'deshabilitado']
const GESTOS: Record<string, Gesture> = {'hover': 'hover', 'presionado': 'press', 'foco': 'focus'}

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulacheckboxgroup-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulacheckboxgroup', `nebulacheckboxgroup-${estado}`)
      await applyCombo(page, combo)
      const longest = await longestTransitionMs(root.locator('[role=checkbox]'))
      if (combo.motion === 'reduce') expect(longest).toBeLessThanOrEqual(REDUCED_MS)
      else expect(longest).toBeGreaterThan(REDUCED_MS)
      await perform(page, root, '[role=checkbox]', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulacheckboxgroup-${estado}-${combo.id}.png`)
    })
  }
}
