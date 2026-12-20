import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulacolumnchooser'

test(`@flow ${ID} ocultar una columna registra el evento`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cuatro`)
  await root.getByRole('checkbox', { name: 'Cliente' }).click()
  await expect(root.getByTestId('events')).toHaveText('change:{"visible":["c0","c2"],"order":["c0","c1","c2","c3"]}')
})

test(`@flow ${ID} Bajar con teclado reordena y se anuncia`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cuatro`)
  await root.getByRole('button', { name: 'Bajar Folio' }).press('Enter')
  await expect(root.locator('.name')).toHaveText(['Cliente', 'Folio', 'Importe', 'Estado'])
  await expect(root.locator('.n-chooser [role=status]')).toHaveText('Columna Folio en posición 2')
})

test(`@flow ${ID} arrastrar por el asa reordena`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cuatro`)
  const grip = (await root.locator('.grip').first().boundingBox())!
  const target = (await root.locator('li').nth(2).boundingBox())!
  await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2)
  await page.mouse.down()
  await page.mouse.move(grip.x + grip.width / 2, target.y + target.height / 2, { steps: 5 })
  await expect(root.locator('li').nth(2)).toHaveClass(/over/)
  await page.mouse.up()
  await expect(root.locator('.name')).toHaveText(['Cliente', 'Importe', 'Folio', 'Estado'])
})

test.describe('tactil', () => {
  test.use({ hasTouch: true })

  test(`@flow ${ID} arrastrar con el dedo por el asa reordena`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'el toque sintético usa el protocolo CDP, exclusivo de Chromium')
    const root = await openVariant(page, ID, `${ID}-cuatro`)
    const grip = (await root.locator('.grip').first().boundingBox())!
    const target = (await root.locator('li').nth(1).boundingBox())!
    const session = await page.context().newCDPSession(page)
    const x = grip.x + grip.width / 2
    const touch = (type: string, y?: number) => session.send('Input.dispatchTouchEvent', { type, touchPoints: y === undefined ? [] : [{ x, y }] } as never)
    await touch('touchStart', grip.y + grip.height / 2)
    await touch('touchMove', target.y + target.height / 2)
    await touch('touchEnd')
    await expect(root.locator('.name')).toHaveText(['Cliente', 'Folio', 'Importe', 'Estado'])
  })
})

test(`@flow ${ID} arrastrar al borde de la ventana desplaza la lista`, async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 320 })
  const root = await openVariant(page, ID, `${ID}-doce`)
  const grip = (await root.locator('.grip').first().boundingBox())!
  await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2)
  await page.mouse.down()
  await page.mouse.move(grip.x + grip.width / 2, 310, { steps: 5 })
  await expect(root.locator('li').last()).toBeInViewport()
  await page.mouse.up()
  await expect(root.locator('.name').first()).toHaveText('Cliente')
})
