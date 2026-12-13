import { expect, test, type Locator } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulafileupload'

async function dropFile(zone: Locator, name: string, size: number, type: string): Promise<void> {
  await zone.evaluate(
    (element, spec) => {
      const data = new DataTransfer()
      data.items.add(new File([new Uint8Array(spec.size)], spec.name, { type: spec.type }))
      element.dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true }))
    },
    { name, size, type },
  )
}

test(`@flow ${ID} soltar un archivo permitido agrega la fila y registra select`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await dropFile(root.locator('.fu-zone'), 'contrato.pdf', 2048, 'application/pdf')
  await expect(root.locator('.fu-name')).toHaveText(['contrato.pdf'])
  await expect(root.getByTestId('event-log')).toContainText('select:contrato.pdf')
})

test(`@flow ${ID} soltar uno mayor que el máximo muestra el rechazo y registra reject`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await dropFile(root.locator('.fu-zone'), 'enorme.pdf', 3 * 1024 * 1024, 'application/pdf')
  await expect(root.getByRole('alert')).toContainText('enorme.pdf: supera el tamaño máximo')
  await expect(root.getByTestId('event-log')).toContainText('reject:enorme.pdf:size')
  await expect(root.locator('.fu-row')).toHaveCount(0)
})

test(`@flow ${ID} subiendo al 50 % muestra la barra y el porcentaje`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-subiendo`)
  await expect(root.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50')
  await expect(root.locator('.fu-percent')).toHaveText(/50\s?%/)
})

test(`@flow ${ID} sin arrastre no hay zona y quitar un archivo registra remove`, async ({ page }) => {
  const plain = await openVariant(page, ID, `${ID}-sin-arrastre`)
  await expect(plain.locator('.fu-zone')).toHaveCount(0)
  await expect(plain.getByRole('button', { name: 'Elegir archivos' })).toBeVisible()
  const root = await openVariant(page, ID, `${ID}-lista`)
  await root.getByRole('button', { name: 'Quitar logo.png' }).click()
  await expect(root.getByTestId('event-log')).toContainText('remove:f3')
  await expect(root.locator('.fu-row')).toHaveCount(3)
})

test(`@flow ${ID} nombres y errores largos sin espacios no desbordan a 390 px`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const root = await openVariant(page, ID, `${ID}-textos-largos`)
  await dropFile(root.locator('.fu-zone'), `${'a'.repeat(300)}.exe`, 10, '')
  await expect(root.getByRole('alert')).toBeVisible()
  await expect(root.locator('.fu-error')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
  const rights = await root
    .locator('.fu-reasons, .fu-error, .fu-actions')
    .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().right))
  expect(rights).toHaveLength(3)
  for (const right of rights) expect(right).toBeLessThanOrEqual(390)
})

test(`@flow ${ID} quitar con teclado deja el foco en la fila siguiente`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-lista`)
  await root.getByRole('button', { name: 'Quitar factura-noviembre.xml' }).focus()
  await page.keyboard.press('Enter')
  await expect(root.getByRole('button', { name: 'Quitar logo.png' })).toBeFocused()
})
