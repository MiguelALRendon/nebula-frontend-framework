import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'
import { openScheduler, SCHEDULER } from './planningSupport'
import { VARIANTS } from './variants'

for (const variant of VARIANTS.NebulaResourceScheduler) {
  test(`@browsers ${SCHEDULER}-${variant} se dibuja sin errores`, async ({ page }) => {
    const errors = collectErrors(page)
    const root = await openScheduler(page, variant)
    if (variant === 'semana') {
      await expect(root.locator('button.block')).toHaveCount(7)
      await expect(root.locator('.head [role="columnheader"]')).toHaveCount(8)
    }
    if (variant === 'dia') await expect(root.locator('.head [role="columnheader"]')).toHaveCount(21)
    expect(errors).toEqual([])
  })

  test(`@browsers ${SCHEDULER}-${variant} no desborda a 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openScheduler(page, variant)
    const excess = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(excess).toBeLessThanOrEqual(0)
    const section = await page.locator('section.scheduler').evaluate((element) => element.getBoundingClientRect().right - window.innerWidth)
    expect(section).toBeLessThanOrEqual(0)
  })
}

test(`@browsers ${SCHEDULER} Día y Semana cambian las columnas y el periodo se navega`, async ({ page }) => {
  const root = await openScheduler(page, 'semana')
  await root.getByRole('radio', { name: 'Día' }).click()
  await expect(root.locator('.head [role="columnheader"]')).toHaveCount(21)
  await expect(root.locator('.period')).toHaveText('lunes, 14 de diciembre de 2026')
  await root.getByRole('button', { name: 'Periodo siguiente' }).click()
  await expect(root.locator('.period')).toHaveText('martes, 15 de diciembre de 2026')
  await root.getByRole('radio', { name: 'Semana' }).click()
  await expect(root.locator('.head [role="columnheader"]')).toHaveCount(8)
})

test(`@browsers ${SCHEDULER} las flechas mueven el foco entre eventos, Enter elige y RePág cambia la semana`, async ({ page }) => {
  const root = await openScheduler(page, 'semana')
  const blocks = root.locator('button.block')
  await blocks.first().focus()
  await page.keyboard.press('ArrowRight')
  await expect(blocks.nth(1)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(root.getByTestId('log')).toHaveText('e2')
  await page.keyboard.press('PageDown')
  await expect(root.locator('.period')).toHaveText('21 dic – 27 dic 2026')
  await expect(root.locator('[role="grid"]')).toBeFocused()
})

test(`@browsers ${SCHEDULER} los eventos traslapados no se tapan`, async ({ page }) => {
  const root = await openScheduler(page, 'solapados')
  const boxes = await root.locator('button.block').evaluateAll((elements) => elements.slice(0, 3).map((element) => element.getBoundingClientRect()))
  for (let first = 0; first < boxes.length; first += 1) {
    for (let second = first + 1; second < boxes.length; second += 1) {
      const overlap =
        boxes[first].bottom > boxes[second].top &&
        boxes[second].bottom > boxes[first].top &&
        boxes[first].right > boxes[second].left &&
        boxes[second].right > boxes[first].left
      expect(overlap).toBe(false)
    }
  }
})

test(`@browsers ${SCHEDULER} en inglés la semana empieza en domingo y las horas van en 12 horas`, async ({ page }) => {
  const root = await openScheduler(page, 'ingles')
  await expect(root.locator('.head [role="columnheader"]').nth(1)).toContainText('13')
  await root.getByRole('radio', { name: 'Day' }).click()
  await expect(root.locator('.head [role="columnheader"]').nth(1)).toHaveText(/8:00\s?AM/)
})
