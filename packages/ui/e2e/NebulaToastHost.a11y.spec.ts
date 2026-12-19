import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'
import { teleportedAxeSuite } from './keyboardSuites'

const ID = 'nebulatoasthost'
const ESTADOS: readonly string[] = VARIANTS.NebulaToastHost

axeSuite({ storyId: ID, variants: ESTADOS })

teleportedAxeSuite(ID, 'tonos', '[data-toast-host]')

test(`@a11y ${ID} el botón de cerrar de cada aviso se alcanza y se activa con el teclado`, async ({ page }) => {
  await openVariant(page, ID, `${ID}-tonos`)
  const toasts = page.locator('[data-toast-host] .toast')
  await expect(toasts).toHaveCount(4)
  const first = toasts.first().getByRole('button', { name: 'Cerrar notificación' })
  await first.focus()
  await page.keyboard.press('Enter')
  await expect(toasts).toHaveCount(3)
})
