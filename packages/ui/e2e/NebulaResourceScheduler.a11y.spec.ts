import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { expectCircleFocusRing, expectContrast, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { colors, expectRingOver, opaque, openScheduler, ratio, SCHEDULER } from './planningSupport'
import { meetsContrast, type Rgb } from '../src/utils/quality/contrast'
import { VARIANTS } from './variants'

const WHITE: Rgb = [255, 255, 255]

for (const variant of VARIANTS.NebulaResourceScheduler) {
  for (const combo of buildMatrix()) {
    test(`@a11y ${SCHEDULER}-${variant} ${combo.id} sin violaciones axe y con contraste`, async ({ page }) => {
      const root = await openScheduler(page, variant)
      await applyCombo(page, combo)
      const results = await new AxeBuilder({ page })
        .include('[data-testid="story-root"]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`)).toEqual([])
      if (variant === 'vacio' || variant === 'muchas') return
      await expectContrast(page, root.locator('.period'), 'texto', 1)
      const heads = root.locator('.colhead')
      for (let index = 0; index < Math.min(await heads.count(), 4); index += 1) await expectContrast(page, heads.nth(index), 'texto', 1)
      await expectContrast(page, root.locator('.rowhead[role="rowheader"]').first(), 'texto', 1)
      await expectContrast(page, root.locator('button.block .label').first(), 'texto', 1)
      const card = opaque((await colors(root.locator('.scroll'))).background, WHITE)
      const block = await colors(root.locator('button.block').first())
      const ringRatio = ratio(opaque(block.ring, card), card)
      expect(meetsContrast(ringRatio, 'icono'), `contorno del evento ${ringRatio.toFixed(2)}`).toBe(true)
      if (combo.motion === 'reduce') await expectNoTransitions(root.locator('button.block'))
    })
  }
}

for (const combo of buildMatrix().filter((item) => item.density === 'comfortable' && item.motion === 'normal')) {
  test(`@a11y ${SCHEDULER} anillo de foco del evento y de los botones ${combo.id}`, async ({ page }) => {
    const root = await openScheduler(page, 'semana')
    await applyCombo(page, combo)
    const block = root.locator('button.block').first()
    await block.focus()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Tab')
    await expectRingOver(block, root.locator('.scroll'))
    const next = root.getByRole('button', { name: 'Periodo siguiente' })
    await next.focus()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Tab')
    await expectCircleFocusRing(page, next)
  })
}

test(`@a11y ${SCHEDULER} los iconos de los botones tienen contraste en claro y oscuro`, async ({ page }) => {
  const root = await openScheduler(page, 'semana')
  for (const combo of buildMatrix().filter((item) => item.motion === 'normal')) {
    await applyCombo(page, combo)
    const icons = root.locator('.nav button .btn-icon')
    await expectContrast(page, icons, 'icono', await icons.count())
  }
})

test(`@a11y ${SCHEDULER} la rejilla, las filas y el evento se anuncian con su estructura`, async ({ page }) => {
  const root = await openScheduler(page, 'semana')
  await expect(root.getByRole('grid', { name: 'Agenda de recursos' })).toBeVisible()
  await expect(root.getByRole('row')).toHaveCount(4)
  await expect(root.getByRole('rowheader')).toHaveCount(3)
  await expect(root.getByRole('button', { name: /^Planeación, Sala Aurora, del lun/ })).toBeVisible()
  await expect(root.locator('.period')).toHaveAttribute('aria-live', 'polite')
})

test(`@a11y ${SCHEDULER} el movimiento reducido quita las transiciones del evento`, async ({ page }) => {
  const root = await openScheduler(page, 'semana')
  await applyCombo(
    page,
    buildMatrix().find((item) => item.motion === 'reduce')!,
  )
  await expectNoTransitions(root.locator('button.block'))
})
