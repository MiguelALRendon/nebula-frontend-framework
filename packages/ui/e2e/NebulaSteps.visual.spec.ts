import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const GESTOS: Record<string, Gesture> = {}
const OBJETIVOS: Record<string, string> = {}

for (const estado of VARIANTS.NebulaSteps) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulasteps-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulasteps', `nebulasteps-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, OBJETIVOS[estado] ?? '.story-title', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulasteps-${estado}-${combo.id}.png`)
    })
  }
}
