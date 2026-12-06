import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'

const ESTADOS = ['vacio', 'parcial', 'invalido', 'clabe-invalida', 'completo', 'hover', 'presionado', 'foco', 'deshabilitado']
const GESTOS: Record<string, [Gesture, string]> = {'presionado': ['press', '.mi-input'], 'hover': ['hover', '.mi-input'], 'foco': ['focus', '']}

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulamaskedinput-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulamaskedinput', `nebulamaskedinput-${estado}`)
      await applyCombo(page, combo)
      const [gesture, target] = GESTOS[estado] ?? ['none', '']
      await perform(page, root, target, gesture)
      await expect(root).toHaveScreenshot(`nebulamaskedinput-${estado}-${combo.id}.png`)
    })
  }
}
