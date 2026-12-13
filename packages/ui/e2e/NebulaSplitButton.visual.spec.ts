import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const GESTOS: Record<string, Gesture> = { hover: 'hover', foco: 'focus', abierto: 'click' }
const OBJETIVOS: Record<string, string> = { hover: '.sb-main', abierto: '.sb-more' }

for (const estado of VARIANTS.NebulaSplitButton) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulasplitbutton-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulasplitbutton', `nebulasplitbutton-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, OBJETIVOS[estado] ?? '.story-title', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulasplitbutton-${estado}-${combo.id}.png`)
    })
  }
}
