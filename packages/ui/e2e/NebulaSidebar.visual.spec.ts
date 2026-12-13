import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaSidebar
const GESTOS: Record<string, Gesture> = { hover: 'hover', foco: 'focus' }

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulasidebar-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulasidebar', `nebulasidebar-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, '.sb-item', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulasidebar-${estado}-${combo.id}.png`)
    })
  }
}
