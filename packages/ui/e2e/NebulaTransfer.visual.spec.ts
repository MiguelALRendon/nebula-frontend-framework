import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const GESTOS: Record<string, Gesture> = { 'con-seleccion': 'click', hover: 'hover', foco: 'focus' }

for (const estado of VARIANTS.NebulaTransfer) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulatransfer-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulatransfer', `nebulatransfer-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, '[role="option"]', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulatransfer-${estado}-${combo.id}.png`)
    })
  }
}
