import { test, expect } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { FLOW, openFlow, stateOf } from './editorSupport'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaFlowEditor.filter((variant) => variant !== 'muchas')) {
  for (const combo of buildMatrix()) {
    test(`@visual ${FLOW}-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openFlow(page, estado, stateOf(estado))
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`${FLOW}-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
