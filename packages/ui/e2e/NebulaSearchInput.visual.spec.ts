import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { longestTransitionMs, openVariant, perform, REDUCED_MS, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaSearchInput
const CON_BOTON = ['con-texto', 'presionado']
const GESTOS: Record<string, [Gesture, string]> = {'hover': ['hover', '.si-input'], 'presionado': ['press', '.si-clear'], 'foco': ['focus', '']}

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulasearchinput-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulasearchinput', `nebulasearchinput-${estado}`)
      await applyCombo(page, combo)
      if (CON_BOTON.includes(estado)) {
        const longest = await longestTransitionMs(root.locator('.si-clear'))
        if (combo.motion === 'reduce') expect(longest).toBeLessThanOrEqual(REDUCED_MS)
        else expect(longest).toBeGreaterThan(REDUCED_MS)
      }
      const [gesture, target] = GESTOS[estado] ?? ['none', '']
      await perform(page, root, target, gesture)
      await expect(root).toHaveScreenshot(`nebulasearchinput-${estado}-${combo.id}.png`)
    })
  }
}
