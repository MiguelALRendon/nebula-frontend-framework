import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, settled, type Gesture, dialogFor } from './helpers'

const CERRADOS = ['cerrado', 'con-valor', 'hover', 'presionado', 'foco', 'deshabilitado']
const ABIERTOS = ['abierto', 'abierto-vacio']
const GESTOS: Record<string, Gesture> = { hover: 'hover', presionado: 'press', foco: 'focus' }

for (const estado of [...CERRADOS, ...ABIERTOS]) {
  for (const combo of buildMatrix()) {
    test(`@visual nebuladatetimepicker-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebuladatetimepicker', `nebuladatetimepicker-${estado}`)
      await applyCombo(page, combo)
      if (ABIERTOS.includes(estado)) {
        await root.locator('button.dt-field').first().click()
        const dialog = await dialogFor(root.locator('button.dt-field'))
        await settled(dialog)
        await expect(page).toHaveScreenshot(`nebuladatetimepicker-${estado}-${combo.id}.png`)
        return
      }
      await perform(page, root, 'button.dt-field', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebuladatetimepicker-${estado}-${combo.id}.png`)
    })
  }
}
