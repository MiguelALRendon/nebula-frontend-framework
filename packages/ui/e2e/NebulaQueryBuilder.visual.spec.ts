import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaQueryBuilder
const GESTOS: Record<string, Gesture> = { hover: 'hover', presionado: 'press', foco: 'focus' }
const PANEL = ['movil', 'contenedor']

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaquerybuilder-${estado} ${combo.id}`, async ({ page }) => {
      if (estado === 'movil') await page.setViewportSize({ width: 390, height: 844 })
      const root = await openVariant(page, 'nebulaquerybuilder', `nebulaquerybuilder-${estado}`)
      await applyCombo(page, combo)
      const name = `nebulaquerybuilder-${estado}-${combo.id}.png`
      if (PANEL.includes(estado)) {
        await root.getByRole('button', { name: 'Editar consulta' }).click()
        await expect(page.getByRole('dialog', { name: 'Editar consulta' })).toBeVisible()
        await expect(page).toHaveScreenshot(name)
        return
      }
      await perform(page, root, 'button.add-condition', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(name)
    })
  }
}
