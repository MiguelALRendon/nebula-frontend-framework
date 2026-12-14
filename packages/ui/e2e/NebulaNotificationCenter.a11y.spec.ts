import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { expectContrast, expectFocusRing } from './a11y-checks'
import { narrowSuite } from './feedbackSuites'
import { applyCombo, buildMatrix, MIN_TOUCH_PX, openVariant, settled, sizesOf } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulanotificationcenter', variants: VARIANTS.NebulaNotificationCenter }
const NARROW_WIDTH = 320

axeSuite(spec)
narrowSuite(spec)

async function openPanel(page: Page, variant: string) {
  const root = await openVariant(page, spec.storyId, `${spec.storyId}-${variant}`)
  const bell = root.locator('.bell button')
  await bell.click()
  const panel = page.getByRole('dialog')
  await settled(panel)
  return { root, bell, panel }
}

for (const variant of spec.variants) {
  for (const combo of buildMatrix()) {
    test(`@a11y nebulanotificationcenter-${variant} abierto sin violaciones axe ${combo.id}`, async ({ page }) => {
      const { panel } = await openPanel(page, variant)
      await applyCombo(page, combo)
      await panel.evaluate((element) => element.setAttribute('id', 'bandeja-auditada'))
      const results = await new AxeBuilder({ page }).include('#bandeja-auditada').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
      expect(results.violations.map((violation) => violation.id)).toEqual([])
    })
  }

  test(`@browsers nebulanotificationcenter-${variant} abierto cabe en ${NARROW_WIDTH}px`, async ({ page }) => {
    await page.setViewportSize({ width: NARROW_WIDTH, height: 640 })
    const { panel } = await openPanel(page, variant)
    const box = (await panel.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(NARROW_WIDTH + 1)
    expect(box.y + box.height).toBeLessThanOrEqual(640 + 1)
    expect(await panel.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0)
  })
}

for (const combo of buildMatrix()) {
  test(`@a11y nebulanotificationcenter contraste de la bandeja ${combo.id}`, async ({ page }) => {
    const { panel } = await openPanel(page, 'bandeja')
    await applyCombo(page, combo)
    for (const selector of ['.title', '.text', '.time']) await expectContrast(page, panel.locator(`.rows li:first-child ${selector}`), 'texto', 1)
    await expectContrast(page, panel.locator('.rows li:first-child .tone'), 'icono', 1)
    for (const item of await panel.locator('.rows li').all()) await expectContrast(page, item.locator('.tone'), 'icono', 1)
  })
}

test('@density nebulanotificationcenter filas y botones de 24px y filas menores en compacto', async ({ page }) => {
  const { panel } = await openPanel(page, 'bandeja')
  const heights = async () => {
    for (const size of await sizesOf(panel.locator('button'))) {
      expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
      expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
    }
    return (await sizesOf(panel.locator('.rows li'))).reduce((sum, size) => sum + size.height, 0)
  }
  const comfortable = await heights()
  await page.evaluate(() => (document.documentElement.dataset.density = 'compact'))
  expect(await heights()).toBeLessThan(comfortable)
})

test('@a11y nebulanotificationcenter marca leídas, conserva el aviso al expirar el toast y devuelve el foco con Escape', async ({ page }) => {
  const root = await openVariant(page, spec.storyId, `${spec.storyId}-bandeja`)
  const bell = root.getByRole('button', { name: 'Abrir notificaciones' })
  const bubble = root.locator('.center .bubble')
  await expect(bubble).toHaveText('2')
  await bell.click()
  const panel = page.getByRole('dialog', { name: 'Notificaciones' })
  await expect(panel).toBeFocused()
  await expect(panel.locator('li.unread')).toHaveCount(2)
  await panel.locator('li.unread .main').first().click()
  await expect(bubble).toHaveText('1')
  await panel.getByRole('button', { name: 'Marcar todo como leído' }).click()
  await expect(bubble).toHaveCount(0)
  await panel.locator('.drop').first().click()
  await expect(panel.locator('li')).toHaveCount(2)
  await expect(panel.locator('.drop').first()).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  await expectFocusRing(page, panel.locator('.drop').first())
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expect(bell).toBeFocused()

  await root.getByRole('button', { name: 'Enviar aviso' }).click()
  const toast = page.locator('.toast', { hasText: 'Fallo' })
  await expect(toast).toBeVisible()
  await expect(toast).toHaveCount(0, { timeout: 8000 })
  await expect(bubble).toHaveText('1')
  await bell.click()
  await expect(panel.locator('li', { hasText: 'Fallo' })).toHaveCount(1)
  const viewport = page.viewportSize()!
  await page.mouse.click(viewport.width - 4, viewport.height - 4)
  await expect(panel).toHaveCount(0)
})

test('@browsers nebulanotificationcenter con la campana al pie la bandeja sube y queda en pantalla', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 600 })
  const root = await openVariant(page, spec.storyId, `${spec.storyId}-bandeja`)
  await root.evaluate((element) => (element.style.cssText = 'position: fixed; inset: auto 0 0 auto; overflow: hidden; z-index: calc(var(--z-modal) + 1)'))
  await root.locator('.bell button').click()
  const panel = page.getByRole('dialog')
  await settled(panel)
  const box = (await panel.boundingBox())!
  expect(box.y).toBeGreaterThanOrEqual(0)
  expect(box.y + box.height).toBeLessThanOrEqual(600)
  expect(box.height).toBeGreaterThan(150)
  await expect(panel).toHaveCSS('z-index', '1101')
  await page.keyboard.press('Shift+Tab')
  await expect(panel).toHaveCount(0)
  await expect(root.locator('.bell button')).toBeFocused()
})
