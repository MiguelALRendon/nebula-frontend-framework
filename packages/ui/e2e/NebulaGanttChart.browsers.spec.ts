import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'
import { bars, GANTT, openGantt, selectBar } from './ganttSupport'
import { VARIANTS } from './variants'

for (const variant of VARIANTS.NebulaGanttChart) {
  test(`@browsers ${GANTT}-${variant} se dibuja sin errores`, async ({ page }) => {
    const errors = collectErrors(page)
    const root = await openGantt(page, variant)
    if (variant === 'con-datos') await expect(bars(root)).toHaveCount(6)
    expect(errors).toEqual([])
  })

  test(`@browsers ${GANTT}-${variant} no desborda a 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openGantt(page, variant)
    const excess = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(excess).toBeLessThanOrEqual(0)
    const section = await page.locator('section.gantt').evaluate((element) => element.getBoundingClientRect().right - window.innerWidth)
    expect(section).toBeLessThanOrEqual(0)
  })
}

test(`@browsers ${GANTT} flecha derecha mueve la tarea un día y lo anuncia`, async ({ page }) => {
  const root = await openGantt(page, 'con-datos')
  await bars(root).first().focus()
  await page.keyboard.press('ArrowRight')
  await expect(root.getByTestId('log')).toHaveText('analisis 2026-12-02 2026-12-05')
  await expect(root.locator('[aria-live]')).toHaveText('Análisis: del 2 dic 2026 al 5 dic 2026')
  await expect(bars(root).first()).toBeFocused()
})

test(`@browsers ${GANTT} un clic elige la tarea y las dependencias se agregan y quitan con el panel`, async ({ page }) => {
  const root = await openGantt(page, 'con-datos')
  const arrows = () => root.locator('.arrow path').count()
  const before = await arrows()
  await bars(root).nth(4).locator('.bar').click()
  await expect(root.locator('.panel')).toBeVisible()
  await root.getByRole('button', { name: 'Quitar dependencia de Construcción' }).click()
  await expect.poll(arrows).toBe(before - 1)
  await root
    .getByRole('combobox', { name: 'Depende de' })
    .or(root.getByRole('button', { name: /Depende de/ }))
    .first()
    .click()
  await page.getByRole('option', { name: 'Construcción' }).click()
  await root.getByRole('button', { name: 'Agregar dependencia' }).click()
  await expect.poll(arrows).toBe(before)
})

test(`@browsers ${GANTT} el panel mueve la tarea sin arrastrar`, async ({ page }) => {
  const root = await openGantt(page, 'con-datos')
  await selectBar(root, 1)
  await root.getByRole('button', { name: 'Atrasar el fin un día' }).click()
  await expect(root.getByTestId('log')).toHaveText('diseno 2026-12-05 2026-12-11')
})

test(`@browsers ${GANTT} arrastrar la barra mueve las fechas y Escape cancela`, async ({ page }) => {
  const root = await openGantt(page, 'con-datos')
  const bar = root.locator('.bar-wrapper .bar').nth(1)
  const box = (await bar.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2, { steps: 6 })
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await expect(root.getByTestId('log')).toHaveText('')
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2, { steps: 6 })
  await page.mouse.up()
  await expect(root.getByTestId('log')).toContainText('diseno')
})

test(`@browsers ${GANTT} arrastrar el asa hasta otra barra crea una dependencia`, async ({ page }) => {
  const root = await openGantt(page, 'con-datos')
  const arrows = () => root.locator('.arrow path').count()
  const before = await arrows()
  const source = root.locator('.bar-wrapper .bar').nth(1)
  await source.hover()
  const handle = (await root.locator('.bar-wrapper').nth(1).locator('.link-handle').boundingBox())!
  const target = (await root.locator('.bar-wrapper .bar').nth(2).boundingBox())!
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2)
  await page.mouse.down()
  await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 8 })
  await page.mouse.up()
  await expect.poll(arrows).toBe(before + 1)
})
