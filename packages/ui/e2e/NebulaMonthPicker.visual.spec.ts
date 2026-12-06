import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, settled, type Gesture, dialogFor } from './helpers'

const CERRADOS = ['cerrado', 'con-valor', 'hover', 'presionado', 'foco', 'deshabilitado']
const ABIERTOS = ['abierto', 'abierto-con-limites']
const GESTOS: Record<string, Gesture> = { hover: 'hover', presionado: 'press', foco: 'focus' }

for (const estado of [...CERRADOS, ...ABIERTOS]) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulamonthpicker-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulamonthpicker', `nebulamonthpicker-${estado}`)
      await applyCombo(page, combo)
      if (ABIERTOS.includes(estado)) {
        await root.locator('button.mp-field').first().click()
        const dialog = await dialogFor(root.locator('button.mp-field'))
        await settled(dialog)
        await expect(page).toHaveScreenshot(`nebulamonthpicker-${estado}-${combo.id}.png`)
        return
      }
      await perform(page, root, 'button.mp-field', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulamonthpicker-${estado}-${combo.id}.png`)
    })
  }
}
