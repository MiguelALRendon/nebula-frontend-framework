import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaTableToolbar
const GESTOS: Record<string, Gesture> = { hover: 'hover', presionado: 'press', foco: 'focus' }

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulatabletoolbar-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulatabletoolbar', `nebulatabletoolbar-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, 'button.quick', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulatabletoolbar-${estado}-${combo.id}.png`)
    })
  }
}
