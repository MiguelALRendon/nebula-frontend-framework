import { expect, test, type Page } from '@playwright/test'
import { expectContrast, expectDialogClean, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant, settled } from './helpers'
import { axeSuite } from './suites'

const ID = 'nebulaappcontainer'

axeSuite({ storyId: ID, variants: ['default', 'colapsado'] })

async function openPanel(page: Page) {
  await page.setViewportSize({ width: 375, height: 700 })
  const root = await openVariant(page, ID, `${ID}-panel`)
  await root.getByRole('button', { name: 'Abrir navegación' }).click()
  const panel = page.getByRole('dialog', { name: 'Navegación principal' })
  await expect(panel).toBeVisible()
  await panel.evaluate((element) => {
    element.id = 'panel-navegacion'
    return Promise.allSettled(element.getAnimations({ subtree: true }).map((animation) => animation.finished))
  })
  await settled(panel)
  return { root, panel }
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} en movil sin violaciones con el panel cerrado y abierto ${combo.id}`, async ({ page }) => {
    const { panel } = await openPanel(page)
    await applyCombo(page, combo)
    await expectDialogClean(page, panel)
    await expectContrast(page, panel.locator('.sb-heading'), 'texto', 2)
    await expectContrast(page, panel.locator('.drawer-close svg'), 'icono', 1)
  })
}

test(`@a11y ${ID} recorre barra lateral, barra superior, pestañas y contenido en orden`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-default`)
  const order: string[] = []
  for (let step = 0; step < 12; step += 1) {
    await page.keyboard.press('Tab')
    order.push(await page.evaluate(() => ['.n-sidebar', '.n-topbar', '.n-tabs', 'main'].find((part) => document.activeElement?.closest(part)) ?? ''))
  }
  expect([...new Set(order.filter(Boolean))]).toEqual(['.n-sidebar', '.n-topbar', '.n-tabs', 'main'])
  await expect(root.getByRole('navigation')).toHaveCount(2)
  await expect(root.getByRole('navigation', { name: 'Ruta de navegación' })).toHaveCount(1)
  await expect(root.getByRole('banner')).toHaveCount(1)
  await expect(root.getByRole('main', { name: 'Contenido' })).toHaveCount(1)
})

test(`@a11y ${ID} el panel retiene el foco, se cierra con Esc y lo devuelve al boton de menu`, async ({ page }) => {
  const { root, panel } = await openPanel(page)
  await expect(panel).toBeFocused()
  await page.keyboard.press('Tab')
  await expectFocusRing(page, panel.getByRole('button', { name: 'Cerrar navegación' }))
  await page.keyboard.press('Shift+Tab')
  await expect.poll(() => panel.evaluate((element) => element.contains(document.activeElement))).toBe(true)
  await expect(root.locator('.n-app')).toHaveAttribute('inert', '')
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expectFocusRing(page, root.getByRole('button', { name: 'Abrir navegación' }))
})

for (const combo of buildMatrix().filter((entry) => entry.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-default`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.n-sidebar'))
  })
}
