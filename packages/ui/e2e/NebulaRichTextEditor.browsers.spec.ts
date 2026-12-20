import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'
import { openLinkRow, openRich, RICH } from './editorSupport'
import { VARIANTS } from './variants'

for (const variant of VARIANTS.NebulaRichTextEditor) {
  test(`@browsers ${RICH}-${variant} se dibuja sin errores`, async ({ page }) => {
    const errors = collectErrors(page)
    await openRich(page, variant)
    expect(errors).toEqual([])
  })

  test(`@browsers ${RICH}-${variant} no desborda a 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openRich(page, variant)
    const excess = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(excess).toBeLessThanOrEqual(0)
    const section = await page.locator('section.rte').evaluate((element) => element.getBoundingClientRect().right - window.innerWidth)
    expect(section).toBeLessThanOrEqual(0)
  })
}

test(`@browsers ${RICH} escribir y activar negrita emite <strong> y aria-pressed cambia`, async ({ page }) => {
  const root = await openRich(page, 'vacio')
  const bold = root.getByRole('button', { name: 'Negrita' })
  await root.locator('.ProseMirror').click()
  await bold.click()
  await expect(bold).toHaveAttribute('aria-pressed', 'true')
  await expect(root.locator('.ProseMirror')).toBeFocused()
  await page.keyboard.type('fuerte')
  await expect(root.getByTestId('log')).toHaveText('<p><strong>fuerte</strong></p>')
  await expect(root.locator('.placeholder')).toHaveCount(0)
})

test(`@browsers ${RICH} los encabezados y las listas se aplican y deshacer revierte`, async ({ page }) => {
  const root = await openRich(page, 'vacio')
  await root.locator('.ProseMirror').click()
  await root.getByRole('button', { name: 'Encabezado 2' }).click()
  await expect(root.locator('.ProseMirror')).toBeFocused()
  await page.keyboard.type('Título')
  await expect(root.getByTestId('log')).toHaveText('<h2>Título</h2>')
  await root.getByRole('button', { name: 'Encabezado 2' }).click()
  await root.getByRole('button', { name: 'Lista con viñetas' }).click()
  await expect(root.locator('.ProseMirror')).toBeFocused()
  await page.keyboard.type('uno')
  await expect(root.getByTestId('log')).toHaveText('<ul><li><p>Títulouno</p></li></ul>')
  await root.getByRole('button', { name: 'Deshacer' }).click()
  await expect(root.getByTestId('log')).not.toHaveText('<ul><li><p>Títulouno</p></li></ul>')
})

test(`@browsers ${RICH} las flechas recorren la barra y Tab sale al contenido`, async ({ page }) => {
  const root = await openRich(page, 'con-contenido')
  await root.getByRole('button', { name: 'Negrita' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(root.getByRole('button', { name: 'Cursiva' })).toBeFocused()
  await page.keyboard.press('End')
  await expect(
    root
      .getByRole('button', { name: 'Deshacer' })
      .or(root.getByRole('button', { name: 'Enlace' }))
      .first(),
  ).toBeAttached()
  await page.keyboard.press('Tab')
  await expect(root.locator('.ProseMirror')).toBeFocused()
})

test(`@browsers ${RICH} el enlace javascript: se rechaza y uno https se aplica`, async ({ page }) => {
  const root = await openRich(page, 'error-enlace')
  await root.locator('.ProseMirror').click()
  await page.keyboard.press('Control+A')
  const row = await openLinkRow(root)
  await row.getByRole('textbox').fill('javascript:alert(1)')
  await row.getByRole('button', { name: 'Aplicar' }).click()
  await expect(row.getByText('Solo se admiten direcciones http, https y mailto')).toBeVisible()
  await expect(root.getByTestId('log')).not.toContainText('javascript')
  await row.getByRole('textbox').fill('https://example.com')
  await row.getByRole('button', { name: 'Aplicar' }).click()
  await expect(root.getByTestId('log')).toContainText('href="https://example.com"')
  await expect(root.locator('.link-row')).toHaveCount(0)
})

test(`@browsers ${RICH} pegar HTML hostil no ejecuta nada ni deja manejadores`, async ({ page }) => {
  const root = await openRich(page, 'vacio')
  await page.evaluate(() => {
    ;(window as unknown as { __pwn: number }).__pwn = 0
  })
  await root.locator('.ProseMirror').click()
  await page.evaluate(() => {
    const data = new DataTransfer()
    data.setData(
      'text/html',
      '<p onclick="window.__pwn=1">a</p><img src=x onerror="window.__pwn=1"><script>window.__pwn=1</script><a href="javascript:window.__pwn=1">z</a>',
    )
    const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'clipboardData', { value: data })
    document.querySelector('.ProseMirror')!.dispatchEvent(event)
  })
  await expect(root.locator('.ProseMirror')).toContainText('a')
  expect(await page.evaluate(() => (window as unknown as { __pwn: number }).__pwn)).toBe(0)
  const html = await root.getByTestId('log').innerText()
  expect(html).not.toMatch(/onclick|onerror|script|javascript|<img/)
})

test(`@browsers ${RICH} deshabilitado no admite escritura`, async ({ page }) => {
  const root = await openRich(page, 'deshabilitado')
  await expect(root.locator('.ProseMirror')).toHaveAttribute('contenteditable', 'false')
  await expect(root.locator('.ProseMirror')).toHaveAttribute('aria-disabled', 'true')
  await expect(root.locator('.toolbar button').first()).toBeDisabled()
})

test(`@browsers ${RICH} el contenido enorme se desplaza dentro del editor`, async ({ page }) => {
  const root = await openRich(page, 'extremo')
  const box = await root.locator('.ProseMirror').evaluate((element) => ({ client: element.clientHeight, scroll: element.scrollHeight }))
  expect(box.scroll).toBeGreaterThan(box.client)
  expect(await root.locator('.ProseMirror script, .ProseMirror img').count()).toBe(0)
})
