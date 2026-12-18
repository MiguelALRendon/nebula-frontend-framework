import { expect, test } from '@playwright/test'
import { contrastSuite, textOverflowSuite } from './indicatorSuites'
import { narrowSuite } from './feedbackSuites'
import { axeSuite, ringSuite } from './suites'
import { expectFocusRing } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulacommentthread'
const spec = { storyId: ID, variants: VARIANTS.NebulaCommentThread }

axeSuite(spec)
narrowSuite(spec)
textOverflowSuite(spec)
contrastSuite(spec, [
  { selector: '.author', kind: 'texto' },
  { selector: '.when', kind: 'texto' },
  { selector: '.body', kind: 'texto' },
  { selector: '.mention', kind: 'texto' },
  { selector: '.file', kind: 'texto' },
  { selector: '.file-ic', kind: 'icono' },
  { selector: '.empty', kind: 'texto' },
  { selector: '.n-option-text', kind: 'texto' },
])
ringSuite(ID, [
  { variant: 'con-respuestas', targets: [{ selector: '.btn', count: 4 }] },
  { variant: 'responder', targets: [{ selector: '.btn', count: 6 }] },
])

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} Tab enfoca Responder con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-respuestas`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.getByRole('button', { name: 'Responder a Ana Pérez' }))
  })
}

test(`@a11y ${ID} escribir @ abre la lista, Enter inserta y Escape cierra`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-menciones`)
  const campo = root.getByRole('textbox', { name: 'Comentario nuevo' })
  await campo.click()
  await page.keyboard.type('Hola @ma')
  const lista = root.getByRole('listbox', { name: 'Menciones' })
  await expect(lista).toBeVisible()
  await expect(lista.getByRole('option')).toHaveCount(2)
  await expect(campo).toHaveAttribute('aria-activedescendant', (await lista.getByRole('option').first().getAttribute('id'))!)
  await page.keyboard.press('ArrowDown')
  await expect(lista.getByRole('option').nth(1)).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('Enter')
  await expect(campo).toHaveValue('Hola @mario ')
  await expect(lista).toHaveCount(0)
  await page.keyboard.type('@m')
  await expect(lista).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(lista).toHaveCount(0)
  await expect(campo).toBeFocused()
})

test(`@a11y ${ID} Responder abre el campo con foco y Escape lo cierra devolviendo el foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-respuestas`)
  const boton = root.getByRole('button', { name: 'Responder a Ana Pérez' })
  await boton.click()
  await expect(root.getByRole('textbox', { name: 'Respuesta a Ana Pérez' })).toBeFocused()
  await expect(boton).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(root.getByRole('textbox', { name: 'Respuesta a Ana Pérez' })).toHaveCount(0)
  await expect(boton).toBeFocused()
  await expect(root.getByTestId('event-log').locator('li')).toHaveCount(0)
})

test(`@a11y ${ID} enviar texto vacío no registra eventos y con texto sí`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-respuestas`)
  await root.getByRole('button', { name: 'Enviar', exact: true }).click()
  await expect(root.getByTestId('event-log').locator('li')).toHaveCount(0)
  await root.getByRole('textbox', { name: 'Comentario nuevo' }).fill('Listo')
  await root.getByRole('button', { name: 'Enviar', exact: true }).click()
  await expect(root.getByTestId('event-log')).toContainText('submit:Listo:')
})

test(`@a11y ${ID} sin adjuntos no hay selector de archivos`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-sin-adjuntos`)
  await expect(root.getByRole('button', { name: 'Elegir archivos' })).toHaveCount(0)
  await expect(root.locator('.files')).toHaveCount(0)
})
