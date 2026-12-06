import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'

const ESTADOS = ['reposo', 'hover', 'presionado', 'foco', 'vacio', 'error', 'deshabilitado', 'limite-alcanzado']
const GESTOS: Record<string, Gesture> = {'hover': 'hover', 'presionado': 'press', 'foco': 'focus'}

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulapercentinput-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulapercentinput', `nebulapercentinput-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, '.pi-input', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulapercentinput-${estado}-${combo.id}.png`)
    })
  }
}
