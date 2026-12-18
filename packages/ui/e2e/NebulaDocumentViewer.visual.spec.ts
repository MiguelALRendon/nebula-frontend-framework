import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openViewer, VIEWER, waitForPaint } from './viewerSupport'
import { VARIANTS } from './variants'

const SETTLED: Record<string, 'loading' | 'error' | 'ready'> = { cargando: 'loading', error: 'error' }

for (const estado of VARIANTS.NebulaDocumentViewer) {
  for (const combo of buildMatrix()) {
    test(`@visual ${VIEWER}-${estado} ${combo.id}`, async ({ page }) => {
      const state = SETTLED[estado] ?? 'ready'
      const root = await openViewer(page, estado, state)
      if (state === 'ready') await waitForPaint(page)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`${VIEWER}-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
