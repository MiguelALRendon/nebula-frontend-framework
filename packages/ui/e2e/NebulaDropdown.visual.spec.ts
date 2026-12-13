import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const GESTOS: Record<string, Gesture> = { hover: 'hover', foco: 'focus', abierto: 'click' }
const OBJETIVOS: Record<string, string> = { hover: '.n-dropdown', abierto: '.n-dropdown' }

for (const estado of VARIANTS.NebulaDropdown) {
  for (const combo of buildMatrix()) {
    test(`@visual nebuladropdown-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebuladropdown', `nebuladropdown-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, OBJETIVOS[estado] ?? '.story-title', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebuladropdown-${estado}-${combo.id}.png`)
    })
  }
}
