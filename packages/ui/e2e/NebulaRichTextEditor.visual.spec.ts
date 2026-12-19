import { test, expect } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openLinkRow, openRich, RICH, stateOf } from './editorSupport'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaRichTextEditor) {
  for (const combo of buildMatrix()) {
    test(`@visual ${RICH}-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openRich(page, estado, stateOf(estado))
      await applyCombo(page, combo)
      if (estado === 'error-enlace') {
        const row = await openLinkRow(root)
        await row.getByRole('textbox').fill('javascript:alert(1)')
        await row.getByRole('button', { name: 'Aplicar' }).click()
        await expect(row.getByText('Solo se admiten direcciones http, https y mailto')).toBeVisible()
      }
      await expect(root).toHaveScreenshot(`${RICH}-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
