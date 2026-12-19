import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'
import { teleportedAxeSuite } from './keyboardSuites'

const ID = 'nebulaglassmenu'
const ESTADOS: readonly string[] = VARIANTS.NebulaGlassMenu

axeSuite({ storyId: ID, variants: ESTADOS })

teleportedAxeSuite(ID, 'abierto', '.gmenu')

test(`@a11y ${ID} el menú se recorre con flechas y Escape lo cierra`, async ({ page }) => {
  await openVariant(page, ID, `${ID}-abierto`)
  await page.locator('.gmenu').waitFor()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('.gmenu [role=menuitem]').first()).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('.gmenu [role=menuitem]').nth(1)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.locator('.gmenu')).toHaveCount(0)
})
