import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openServiceDialog } from './dialogSuites'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaPrompt) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaprompt-${estado} ${combo.id}`, async ({ page }) => {
      await openServiceDialog(page, 'nebulaprompt', estado)
      await applyCombo(page, combo)
      await expect(page).toHaveScreenshot(`nebulaprompt-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}

for (const combo of buildMatrix()) {
  test(`@visual nebulaprompt-invalido ${combo.id}`, async ({ page }) => {
    const dialog = await openServiceDialog(page, 'nebulaprompt', 'obligatorio')
    await dialog.getByRole('button', { name: 'Aceptar' }).click()
    await expect(dialog.getByText('Escribe un nombre.')).toBeVisible()
    await applyCombo(page, combo)
    await expect(page).toHaveScreenshot(`nebulaprompt-invalido-${combo.id}.png`, { animations: 'disabled' })
  })
}
