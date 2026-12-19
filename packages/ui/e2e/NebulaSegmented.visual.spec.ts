import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaSegmented
const GESTOS: Record<string, Gesture> = { hover: 'hover', presionado: 'press', foco: 'focus' }

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulasegmented-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulasegmented', `nebulasegmented-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, '.seg button', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulasegmented-${estado}-${combo.id}.png`)
    })
  }
}
