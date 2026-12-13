import { expect, test, type Locator, type Page } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulaquerybuilder'

async function choose(page: Page, trigger: Locator, option: string) {
  await trigger.click()
  await page.getByRole('option', { name: option, exact: true }).click()
  await expect(page.getByRole('listbox')).toHaveCount(0)
}

async function addCondition(page: Page, group: Locator, position: number, field: string, operator: string) {
  await group.locator(':scope > .actions button.add-condition').click()
  const condition = group.locator(':scope > .children > .node').nth(position).locator('.condition')
  await choose(page, condition.locator('.subject .control'), field)
  await choose(page, condition.locator('.operator .control'), operator)
  return condition
}

test(`@flow ${ID} construye estado = activo Y (monto >= 100 O cliente = X)`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacia`)
  const outer = root.locator('.group').first()
  const state = await addCondition(page, outer, 0, 'Estado', 'es igual a')
  await choose(page, state.locator('.value .control'), 'Activo')
  await outer.locator(':scope > .actions button.add-group').click()
  const inner = root.getByRole('group', { name: /^Grupo 1\.2/ })
  await inner.getByRole('radio', { name: 'Cualquiera (O)' }).click()
  const amount = await addCondition(page, inner, 0, 'Monto', 'es mayor o igual que')
  await amount.locator('.value input').fill('100')
  const client = await addCondition(page, inner, 1, 'Cliente', 'es igual a')
  await client.locator('.value input').fill('X')
  await expect(root.getByTestId('events')).toHaveText('and(estado eq activo,or(monto gte 100,cliente eq X))')
})

test(`@flow ${ID} no permite un quinto nivel`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-maxima`)
  const buttons = root.locator('button.add-group')
  await expect(buttons).toHaveCount(4)
  await expect(root.getByRole('group', { name: /^Grupo 1\.1\.1\.1/ }).locator('button.add-group')).toBeDisabled()
})

for (const size of [
  { name: 'movil', variant: 'movil', viewport: { width: 390, height: 844 }, full: true },
  { name: 'contenedor de 400px', variant: 'contenedor', viewport: { width: 1280, height: 720 }, full: false },
]) {
  test(`@flow ${ID} ${size.name} abre el panel, sus listas se usan y Escape devuelve el foco`, async ({ page }) => {
    await page.setViewportSize(size.viewport)
    const root = await openVariant(page, ID, `${ID}-${size.variant}`)
    const edit = root.getByRole('button', { name: 'Editar consulta' })
    await edit.click()
    const panel = page.getByRole('dialog', { name: 'Editar consulta' })
    await expect(panel).toBeVisible()
    await expect.poll(async () => (await panel.boundingBox())!.width === size.viewport.width).toBe(size.full)

    const operator = panel.locator('.operator .control').first()
    await operator.click()
    await expect(page.getByRole('listbox')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('listbox')).toHaveCount(0)
    await expect(panel).toBeVisible()
    await choose(page, operator, 'es distinto de')
    await expect(root.getByTestId('events')).toHaveText('')

    await page.keyboard.press('Escape')
    await expect(panel).toHaveCount(0)
    await expect(edit).toBeFocused()

    await edit.click()
    await choose(page, panel.locator('.operator .control').first(), 'es distinto de')
    await panel.getByRole('button', { name: 'Aplicar' }).click()
    await expect(root.getByTestId('events')).toHaveText('and(estado neq activo,monto gte 100)')
  })
}
