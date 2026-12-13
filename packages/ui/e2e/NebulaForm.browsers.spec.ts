import { expect, test } from '@playwright/test'
import { browsersSuite } from './suites'
import { MOBILE_WIDTH, openVariant } from './helpers'
import { VARIANTS } from './variants'
import { sanitizeValue } from '../src/utils/sanitize'

const ID = 'nebulaform'

browsersSuite({ storyId: ID, variants: VARIANTS.NebulaForm }, '.n-form')

test(`@browsers ${ID} el texto saneado sin cierre no crea elementos ni comentarios`, async ({ page }) => {
  const pieces = ['<', '!', '-', '?', '/', 'img', 'script', 'a', ' ', 'x', '=', '"', "'", ' onerror=1', ' src=x', '<!--', '-->']
  let seed = 1
  const next = () => (seed = (seed * 48271) % 2147483647)
  const open = pieces.filter((piece) => !piece.includes('>'))
  const random = Array.from({ length: 3000 }, () => Array.from({ length: 1 + (next() % 8) }, () => open[next() % open.length]).join(''))
  const known = ['avance<meta mensual', 'usa <!-- para comentar', '<img src=x onerror=alert(1)', 'hola <script', 'a</1', 'a<?php', '<!DOCTYPE']
  const live = await page.evaluate(
    (cases) =>
      cases.filter(([, clean]) => {
        const parsed = new DOMParser().parseFromString(`<body><div>${clean}</div>`, 'text/html')
        const comments = parsed.createNodeIterator(parsed, NodeFilter.SHOW_COMMENT)
        return parsed.body.querySelectorAll('*').length !== 1 || comments.nextNode() !== null
      }),
    [...known, ...random].map((input) => [input, sanitizeValue(input)]),
  )
  expect(live).toEqual([])
})

test(`@browsers ${ID} Enter en un campo de texto envia una sola vez`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-simple`)
  const nombre = root.getByRole('textbox', { name: 'Nombre' })
  await nombre.fill('Ana')
  await nombre.press('Enter')
  const log = root.getByTestId('event-log').locator('li')
  await expect(log).toHaveCount(1)
  await expect(log).toContainText('submit {"nombre":"Ana"}')
})

for (const [variant, sent] of [
  ['simple', 'x'],
  ['sin-saneo', '<b>x</b>'],
] as const) {
  test(`@browsers ${ID}-${variant} envia ${sent}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-${variant}`)
    const nombre = root.getByRole('textbox', { name: 'Nombre' })
    await nombre.fill('<b>x</b>')
    await nombre.press('Enter')
    await expect(root.getByTestId('event-log').locator('li')).toContainText(`submit {"nombre":"${sent}"}`)
  })
}

test(`@browsers ${ID}-errores no emite submit y lleva el foco al obligatorio vacio`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-errores`)
  const nombre = root.getByRole('textbox', { name: 'Nombre' })
  await expect(nombre).toBeFocused()
  await expect(nombre).toHaveAttribute('aria-invalid', 'true')
  await expect(root.getByTestId('event-log').locator('li')).toHaveText(['invalid nombre,acepta'])
})

test(`@browsers ${ID}-acciones Guardar envia una vez y Cancelar restaura`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-acciones`)
  const nombre = root.getByRole('textbox', { name: 'Nombre' })
  const save = root.getByRole('button', { name: 'Guardar' })
  await expect(save).toBeDisabled()
  await nombre.fill('Ana')
  await save.click()
  await expect(root.getByTestId('event-log').locator('li')).toHaveCount(1)
  await root.getByRole('button', { name: 'Cancelar' }).click()
  await expect(nombre).toHaveValue('')
  await expect(save).toBeDisabled()
})

test(`@browsers ${ID}-secciones elegir una fecha en el calendario la conserva`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-secciones`)
  const inicio = root.getByRole('button', { name: 'Inicio' })
  await inicio.click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Hoy' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(inicio.locator('.val')).not.toHaveClass(/ph/)
})

test(`@browsers ${ID} un numero mal escrito no envia y Cancelar limpia la caja`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-acciones`)
  await root.getByRole('textbox', { name: 'Nombre' }).fill('Ana')
  const importe = root.getByRole('spinbutton', { name: 'Importe' })
  await importe.pressSequentially('1e')
  await importe.press('Enter')
  await expect(root.locator('.ff-error')).toHaveText('Escribe un número válido.')
  await expect(root.getByTestId('event-log').locator('li')).toHaveText(['invalid importe'])
  await root.getByRole('button', { name: 'Cancelar' }).click()
  await expect.poll(() => importe.evaluate((input: HTMLInputElement) => input.validity.badInput)).toBe(false)
  await importe.focus()
  await page.keyboard.press('5')
  await expect(importe).toHaveValue('5')
})

for (const width of [MOBILE_WIDTH, 1280]) {
  test(`@browsers ${ID} una etiqueta sin espacios no desborda a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 })
    const root = await openVariant(page, ID, `${ID}-secciones`)
    for (const label of [root.locator('label').first(), root.locator('label').nth(1)]) {
      await label.evaluate((element) => {
        element.textContent = 'x'.repeat(300)
      })
      expect(await label.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0)
    }
  })
}
