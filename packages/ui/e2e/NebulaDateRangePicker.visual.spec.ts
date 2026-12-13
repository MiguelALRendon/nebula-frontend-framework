import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, settled, type Gesture, dialogFor } from './helpers'
import { VARIANTS } from './variants'

const CERRADOS = [...VARIANTS.NebulaDateRangePicker]
const ABIERTOS = ['abierto', 'parcial']
const GESTOS: Record<string, Gesture> = { hover: 'hover', presionado: 'press', foco: 'focus' }

for (const estado of [...CERRADOS, ...ABIERTOS]) {
  for (const combo of buildMatrix()) {
    test(`@visual nebuladaterangepicker-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebuladaterangepicker', `nebuladaterangepicker-${estado}`)
      await applyCombo(page, combo)
      if (ABIERTOS.includes(estado)) {
        await root.locator('button.dr-field').first().click()
        const dialog = await dialogFor(root.locator('button.dr-field'))
        await settled(dialog)
        if (estado === 'parcial') await dialog.locator('[data-iso="2026-03-10"]').click()
        await expect(page).toHaveScreenshot(`nebuladaterangepicker-${estado}-${combo.id}.png`)
        return
      }
      await perform(page, root, 'button.dr-field', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebuladaterangepicker-${estado}-${combo.id}.png`)
    })
  }
}
