import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { dialogFor, openVariant, perform, settled, type Gesture } from './helpers'

const CERRADOS = ['cerrado', 'hover', 'presionado', 'foco', 'con-ruta', 'error', 'deshabilitado']
const ABIERTOS: Record<string, { variant: string; path: string[] }> = {
  abierto: { variant: 'abierto', path: [] },
  'abierto-nivel-2': { variant: 'abierto', path: ['México'] },
  'abierto-ruta': { variant: 'abierto-ruta', path: [] },
  'nodo-deshabilitado': { variant: 'abierto', path: ['México'] },
  vacio: { variant: 'vacio', path: [] },
}
const GESTOS: Record<string, Gesture> = { hover: 'hover', presionado: 'press', foco: 'focus' }

for (const estado of [...CERRADOS, ...Object.keys(ABIERTOS)]) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulacascader-${estado} ${combo.id}`, async ({ page }) => {
      const abierto = ABIERTOS[estado]
      const root = await openVariant(page, 'nebulacascader', `nebulacascader-${abierto?.variant ?? estado}`)
      await applyCombo(page, combo)
      if (abierto) {
        await root.locator('button.cs-field').click()
        const dialog = await dialogFor(root.locator('button.cs-field'))
        for (const label of abierto.path) await dialog.getByRole('treeitem', { name: label }).click()
        if (estado === 'nodo-deshabilitado') await dialog.getByRole('treeitem', { name: 'Sonora' }).hover()
        await settled(dialog)
        await expect(page).toHaveScreenshot(`nebulacascader-${estado}-${combo.id}.png`)
        return
      }
      await perform(page, root, 'button.cs-field', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulacascader-${estado}-${combo.id}.png`)
    })
  }
}
