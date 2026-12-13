import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, openVariant } from './helpers'

const ID = 'nebulatextarea'
const heightOf = async (locator: import('@playwright/test').Locator): Promise<number> => locator.evaluate((element) => element.getBoundingClientRect().height)
const LINES = Array.from({ length: 8 }, (_, index) => `linea ${index + 1}`).join('\n')

test(`@autosize ${ID} escribir 8 lineas aumenta la altura`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  const area = root.locator('.ta-input')
  const before = await heightOf(area)
  await area.fill(LINES)
  const after = await heightOf(area)
  expect(after).toBeGreaterThan(before + 40)
})

test(`@autosize ${ID} con maxRows 5 la altura se detiene y aparece desplazamiento interno`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-maximo-filas`)
  const area = root.locator('.ta-input')
  await area.fill(LINES)
  const eight = await heightOf(area)
  await area.fill(`${LINES}\nlinea 9\nlinea 10`)
  expect(await heightOf(area)).toBe(eight)
  const scrolls = await area.evaluate((element) => element.scrollHeight > element.clientHeight)
  expect(scrolls).toBe(true)
  const five = Array.from({ length: 5 }, (_, index) => `l${index}`).join('\n')
  await area.fill(five)
  expect(await heightOf(area)).toBeLessThanOrEqual(eight)
})

test(`@autosize ${ID} borrar el texto devuelve la altura minima`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  const area = root.locator('.ta-input')
  const initial = await heightOf(area)
  await area.fill(LINES)
  await area.fill('')
  expect(await heightOf(area)).toBeCloseTo(initial, 0)
})

test(`@autosize ${ID} sin autoajuste la altura no crece`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-sin-autoajuste`)
  const area = root.locator('.ta-input')
  const before = await heightOf(area)
  await area.fill(LINES)
  expect(await heightOf(area)).toBe(before)
})

test(`@autosize ${ID} al cambiar la densidad la altura sigue ajustada al contenido`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-texto`)
  const area = root.locator('.ta-input')
  for (const density of ['comfortable', 'compact'] as const) {
    await applyCombo(
      page,
      densityCombos().find((combo) => combo.density === density)!,
    )
    await area.fill(LINES)
    const fit = await area.evaluate((element) => ({ height: element.getBoundingClientRect().height, scroll: element.scrollHeight }))
    expect(Math.abs(fit.height - fit.scroll)).toBeLessThanOrEqual(1)
  }
})
