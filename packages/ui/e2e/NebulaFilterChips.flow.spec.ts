import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulafilterchips'

test(`@flow ${ID} quitar un chip lo elimina y Limpiar todo vacia la lista`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cinco`)
  await root.getByRole('button', { name: 'Quitar filtro Estado' }).click()
  await expect(root.getByTestId('events')).toHaveText('remove:estado')
  await expect(root.getByRole('listitem')).toHaveCount(4)
  await expect(root.getByRole('button', { name: 'Quitar filtro Cliente' })).toBeFocused()
  await root.getByRole('button', { name: 'Limpiar todo' }).click()
  await expect(root.getByRole('listitem')).toHaveCount(0)
  await expect(root.getByRole('group', { name: 'Filtros activos' })).toBeFocused()
})
