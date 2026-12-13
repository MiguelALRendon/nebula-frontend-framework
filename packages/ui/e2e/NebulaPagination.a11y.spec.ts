import { expect, test } from '@playwright/test'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { axeSuite, ringSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulapagination'
const VARIANTES: readonly string[] = VARIANTS.NebulaPagination

axeSuite({ storyId: ID, variants: VARIANTES })
ringSuite(ID, [
  {
    variant: 'muchas',
    targets: [
      { selector: 'button.page', count: 5 },
      { selector: '.jump input', count: 1 },
      { selector: 'nav button.btn', count: 2 },
    ],
  },
])

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste del contador e iconos ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-muchas`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.summary'), 'texto', 1)
    await expectContrast(page, root.locator('nav button.btn svg'), 'icono', 2)
  })
}

test(`@a11y ${ID} se recorre y pagina con teclado con foco visible`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-salto`)
  await page.keyboard.press('Tab')
  await expectFocusRing(page, root.getByRole('button', { name: 'Filas por página' }))
  await page.keyboard.press('Tab')
  await expectFocusRing(page, root.getByRole('button', { name: 'Página 1' }))
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(root.getByTestId('events')).toHaveText('update:page:2')
  await expect(root.getByRole('button', { name: 'Página 2' })).toHaveAttribute('aria-current', 'page')
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-muchas`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.n-pagination .pages, .n-pagination .pages *'))
  })
}
