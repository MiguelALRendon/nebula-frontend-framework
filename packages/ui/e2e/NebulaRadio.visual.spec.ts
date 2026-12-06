import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { longestTransitionMs, openVariant, perform, REDUCED_MS, type Gesture } from './helpers'

const ESTADOS = ['reposo', 'seleccionado', 'hover', 'presionado', 'foco', 'deshabilitado', 'deshabilitado-seleccionado']
const GESTOS: Record<string, Gesture> = {'hover': 'hover', 'presionado': 'press', 'foco': 'focus'}

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebularadio-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebularadio', `nebularadio-${estado}`)
      await applyCombo(page, combo)
      const longest = await longestTransitionMs(root.locator('.nr-control'))
      if (combo.motion === 'reduce') expect(longest).toBeLessThanOrEqual(REDUCED_MS)
      else expect(longest).toBeGreaterThan(REDUCED_MS)
      await perform(page, root, '.nr-control', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebularadio-${estado}-${combo.id}.png`)
    })
  }
}
