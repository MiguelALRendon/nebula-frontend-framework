import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulatabletoolbar'

test(`@flow ${ID} las acciones masivas aparecen solo con seleccion`, async ({ page }) => {
  const idle = await openVariant(page, ID, `${ID}-reposo`)
  await expect(idle.getByRole('group', { name: 'Acciones masivas' })).toHaveCount(0)
  const root = await openVariant(page, ID, `${ID}-seleccion`)
  await expect(root.locator('.count')).toHaveText('2 seleccionados')
  await root.getByRole('button', { name: 'Exportar' }).click()
  await expect(root.getByTestId('events')).toHaveText('bulk-action:"export"')
})

test(`@flow ${ID} busqueda y densidad avisan a la aplicacion`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  await root.getByRole('searchbox', { name: 'Buscar' }).fill('norte')
  await expect(root.getByTestId('events')).toHaveText('update:search:"norte"')
  await root.getByRole('radio', { name: 'Compacto' }).click()
  await expect(root.getByTestId('events')).toHaveText('update:density:"compact"')
})

test(`@flow ${ID} las etiquetas largas se parten sin desbordar`, async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  const root = await openVariant(page, ID, `${ID}-seleccion`)
  const long = 'Etiqueta extraordinariamente larga '.repeat(4) + 'sinespacios'.repeat(8)
  for (const selector of ['button.quick', 'button.bulk']) {
    await root
      .locator(selector)
      .first()
      .evaluate((button, text) => {
        const walker = document.createTreeWalker(button, NodeFilter.SHOW_TEXT)
        while (walker.nextNode()) if (walker.currentNode.textContent!.trim()) walker.currentNode.textContent = text
      }, long)
    const size = await root
      .locator(selector)
      .first()
      .evaluate((button) => ({
        right: button.getBoundingClientRect().right,
        limit: button.closest('.n-toolbar')!.getBoundingClientRect().right,
        inner: button.scrollWidth - button.clientWidth,
        lines: button.scrollHeight - button.clientHeight,
      }))
    expect(size.right).toBeLessThanOrEqual(size.limit + 1)
    expect(size.inner).toBeLessThanOrEqual(1)
    expect(size.lines).toBeLessThanOrEqual(1)
  }
})
