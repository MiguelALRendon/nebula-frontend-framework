import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'
import { edges, FLOW, focusNode, nodes, openFlow } from './editorSupport'
import { VARIANTS } from './variants'

const log = (root: import('@playwright/test').Locator) => root.getByTestId('log')

for (const variant of VARIANTS.NebulaFlowEditor) {
  test(`@browsers ${FLOW}-${variant} se dibuja sin errores`, async ({ page }) => {
    const errors = collectErrors(page)
    await openFlow(page, variant)
    expect(errors).toEqual([])
  })

  test(`@browsers ${FLOW}-${variant} no desborda a 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openFlow(page, variant)
    const excess = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(excess).toBeLessThanOrEqual(0)
    const section = await page.locator('section.flow').evaluate((element) => element.getBoundingClientRect().right - window.innerWidth)
    expect(section).toBeLessThanOrEqual(0)
  })
}

test(`@browsers ${FLOW} añadir dos nodos y conectarlos con el panel da 5 nodos y 3 aristas`, async ({ page }) => {
  const root = await openFlow(page, 'con-nodos')
  await root.getByRole('button', { name: 'Añadir nodo' }).click()
  await root.getByRole('button', { name: 'Añadir nodo' }).click()
  await expect(log(root)).toHaveText('5 2')
  await root.getByRole('button', { name: 'Conectar' }).click()
  await nodes(root).filter({ hasText: 'Nodo 4' }).click()
  await expect(log(root)).toHaveText('5 3')
  await expect(edges(root)).toHaveCount(3)
})

test(`@browsers ${FLOW} el teclado mueve 10 px, conecta con C y borra con Supr`, async ({ page }) => {
  const root = await openFlow(page, 'con-nodos')
  const node = await focusNode(root, 2)
  await node.press('ArrowRight')
  await expect(root.locator('[aria-live="polite"]')).toHaveText('Aprobada movido a 50, 320')
  await node.press('Shift+ArrowDown')
  await expect(root.locator('[aria-live="polite"]')).toHaveText('Aprobada movido a 50, 370')
  await node.press('c')
  const origin = await focusNode(root, 0)
  await origin.press('c')
  await expect(log(root)).toHaveText('3 3')
  const target = await focusNode(root, 2)
  await target.press('Delete')
  await expect(log(root)).toHaveText('2 1')
  await expect(nodes(root)).toHaveCount(2)
  await expect(edges(root)).toHaveCount(1)
})

test(`@browsers ${FLOW} arrastrar un nodo cambia su posición y las asas conectan`, async ({ page }) => {
  const root = await openFlow(page, 'con-nodos')
  const first = nodes(root).first()
  const box = (await first.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 120, box.y + box.height / 2, { steps: 8 })
  await page.mouse.up()
  const moved = (await first.boundingBox())!
  expect(Math.abs(moved.x - box.x)).toBeGreaterThan(40)
  const source = (await nodes(root).nth(0).locator('.vue-flow__handle.source').boundingBox())!
  const target = (await nodes(root).nth(2).boundingBox())!
  await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2)
  await page.mouse.down()
  await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 10 })
  await page.mouse.up()
  await expect(edges(root)).toHaveCount(3)
})

test(`@browsers ${FLOW} acercar, alejar y ajustar vista cambian la escala`, async ({ page }) => {
  const root = await openFlow(page, 'con-nodos')
  const scale = () => root.locator('.vue-flow__transformationpane').evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).a)
  const base = await scale()
  await root.getByRole('button', { name: 'Acercar' }).click()
  await expect.poll(scale).toBeGreaterThan(base)
  await root.getByRole('button', { name: 'Alejar' }).click()
  await root.getByRole('button', { name: 'Alejar' }).click()
  await expect.poll(scale).toBeLessThan(base)
  await root.getByRole('button', { name: 'Ajustar vista' }).click()
  await expect.poll(scale).toBeGreaterThan(0)
})

test(`@browsers ${FLOW} solo lectura no permite editar`, async ({ page }) => {
  const root = await openFlow(page, 'solo-lectura')
  await expect(root.getByRole('button', { name: 'Añadir nodo' })).toHaveCount(0)
  const node = await focusNode(root, 0)
  await node.press('ArrowRight')
  await node.press('Delete')
  await expect(log(root)).toHaveText('3 2')
  await node.press('Enter')
  await expect(root.locator('.panel')).toHaveCount(0)
})

test(`@browsers ${FLOW} los datos hostiles se omiten y no se ejecuta nada`, async ({ page }) => {
  const root = await openFlow(page, 'extremo')
  await expect(nodes(root)).toHaveCount(3)
  await expect(edges(root)).toHaveCount(1)
  expect(await root.locator('.canvas img').count()).toBe(0)
})
