import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { longestTransitionMs, openVariant, perform, REDUCED_MS, type Gesture } from './helpers'

const ESTADOS = ['reposo', 'seleccionado', 'horizontal', 'hover', 'presionado', 'foco', 'opcion-deshabilitada', 'deshabilitado']
const GESTOS: Record<string, Gesture> = {'hover': 'hover', 'presionado': 'press', 'foco': 'focus'}

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebularadiogroup-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebularadiogroup', `nebularadiogroup-${estado}`)
      await applyCombo(page, combo)
      const longest = await longestTransitionMs(root.locator('.nr-control'))
      if (combo.motion === 'reduce') expect(longest).toBeLessThanOrEqual(REDUCED_MS)
      else expect(longest).toBeGreaterThan(REDUCED_MS)
      await perform(page, root, '.nr-control', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebularadiogroup-${estado}-${combo.id}.png`)
    })
  }
}
