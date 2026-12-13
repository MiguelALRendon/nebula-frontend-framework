import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaTabStrip
const GESTOS: Record<string, Gesture> = { hover: 'hover', foco: 'focus' }
const OBJETIVOS: Record<string, string> = { hover: '.tab' }

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulatabstrip-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulatabstrip', `nebulatabstrip-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, OBJETIVOS[estado] ?? '.tab', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulatabstrip-${estado}-${combo.id}.png`)
    })
  }
}
