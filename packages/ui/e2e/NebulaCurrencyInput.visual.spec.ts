import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'

const ESTADOS = ['reposo', 'hover', 'presionado', 'foco', 'vacio', 'negativo', 'error', 'deshabilitado', 'limite-alcanzado']
const GESTOS: Record<string, Gesture> = {'hover': 'hover', 'presionado': 'press', 'foco': 'focus'}

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulacurrencyinput-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulacurrencyinput', `nebulacurrencyinput-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, '.ci-input', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulacurrencyinput-${estado}-${combo.id}.png`)
    })
  }
}
