import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const GESTOS: Record<string, Gesture> = { hover: 'hover', foco: 'focus' }
const OBJETIVOS: Record<string, string> = { hover: '.an-link' }

for (const estado of VARIANTS.NebulaAnchorNav) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaanchornav-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaanchornav', `nebulaanchornav-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, OBJETIVOS[estado] ?? '.story-title', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulaanchornav-${estado}-${combo.id}.png`)
    })
  }
}
