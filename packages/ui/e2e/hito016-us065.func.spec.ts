import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'
import { openViewer, waitForPaint } from './viewerSupport'

test('hito016-us065 (a) el visor navega a la última página con el render real', async ({ page }) => {
  const root = await openViewer(page, 'pagina-1')
  await waitForPaint(page)
  const next = root.getByRole('button', { name: 'Página siguiente' })
  await next.click()
  await next.click()
  await expect(root.locator('.status')).toHaveText('Página 3 de 3')
  await expect(next).toBeDisabled()
  await waitForPaint(page)
})

test('hito016-us065 (b) con el visor enfocado Inicio vuelve a la página 1', async ({ page }) => {
  const root = await openViewer(page, 'ultima')
  await expect(root.locator('.status')).toHaveText('Página 3 de 3')
  await root.locator('.viewer').focus()
  await page.keyboard.press('Home')
  await expect(root.locator('.status')).toHaveText('Página 1 de 3')
  await page.keyboard.press('End')
  await expect(root.locator('.status')).toHaveText('Página 3 de 3')
})

test('hito016-us065 (c) un PDF corrupto muestra el aviso de error', async ({ page }) => {
  const root = await openViewer(page, 'error', 'error')
  await expect(root.getByRole('alert')).toContainText('No se pudo abrir el documento')
  await expect(root.locator('.toolbar')).toHaveCount(0)
})

test('hito016-us065 (d) la vista de impresión aísla el contenido sin recortarlo y se restaura', async ({ page, browserName }) => {
  await page.addInitScript(() => {
    const counter = { calls: 0 }
    Object.assign(window, { __printCalls: counter })
    window.print = () => {
      counter.calls += 1
    }
  })
  const root = await openVariant(page, 'nebulaprintview', 'nebulaprintview-contenido-largo')
  await root.getByRole('button', { name: 'Imprimir' }).click()
  await expect.poll(() => page.evaluate(() => (window as unknown as { __printCalls: { calls: number } }).__printCalls.calls)).toBe(1)
  await expect(page.locator('html')).toHaveAttribute('data-nebula-printing', '')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.title()).resolves.toBe('Informe de ejemplo')

  await page.emulateMedia({ media: 'print' })
  await expect(root.getByRole('button', { name: 'Imprimir' })).toBeHidden()
  await expect(root.locator('.print-actions')).toBeHidden()
  await expect(root.getByRole('heading', { name: 'Informe de ejemplo' })).toBeVisible()
  const lastParagraph = root.getByText('Párrafo 150 del informe de ejemplo')
  await expect(lastParagraph).toBeVisible()
  const visibleOutside = await page.evaluate(
    () =>
      [...document.body.children]
        .filter((element) => !element.contains(document.querySelector('[data-nebula-print-target]')))
        .filter((element) => getComputedStyle(element).display !== 'none').length,
  )
  expect(visibleOutside).toBe(0)
  const clipped = await page
    .locator('.clipped')
    .evaluate((element) => ({ overflow: getComputedStyle(element).overflow, height: element.getBoundingClientRect().height }))
  expect(clipped.overflow).toBe('visible')
  expect(clipped.height).toBeGreaterThan(14 * 16)

  if (browserName === 'chromium') {
    const pdf = await page.pdf({ format: 'A4' })
    const pages = pdf.toString('latin1').match(/\/Type\s*\/Page(?![s\w])/g) ?? []
    expect(pages.length).toBeGreaterThan(1)
  }

  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')))
  await expect(page.locator('html')).not.toHaveAttribute('data-nebula-printing', '')
  await page.emulateMedia({ media: 'screen' })
  await expect(root.getByRole('button', { name: 'Imprimir' })).toBeVisible()
})
