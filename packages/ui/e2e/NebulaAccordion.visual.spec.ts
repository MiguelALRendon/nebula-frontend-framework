import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const GESTOS: Record<string, Gesture> = { hover: 'hover', foco: 'focus' }
const OBJETIVOS: Record<string, string> = { hover: '.ac-head' }

for (const estado of VARIANTS.NebulaAccordion) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaaccordion-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaaccordion', `nebulaaccordion-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, OBJETIVOS[estado] ?? '.story-title', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulaaccordion-${estado}-${combo.id}.png`)
    })
  }
}
