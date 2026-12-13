import { expect, test, type Locator, type Page } from '@playwright/test'

const TYPABLE = 'textarea:visible, input:visible:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([disabled])'
const VIEWS = ['Catálogo visual', 'Proyectos', 'Preferencias']

async function open(page: Page, view: string): Promise<void> {
  await page
    .getByRole('button', { name: view, exact: true })
    .or(page.getByRole('treeitem', { name: view }))
    .first()
    .click()
  await expect(page.locator('.pane:visible')).toHaveCount(1)
}

async function doubleRings(fields: Locator): Promise<string[]> {
  const total = await fields.count()
  const failures: string[] = []
  for (let index = 0; index < total; index += 1) {
    const result = await fields.nth(index).evaluate(async (element: HTMLInputElement) => {
      const wrappers: Element[] = []
      for (let node = element.parentElement; node && wrappers.length < 3; node = node.parentElement) wrappers.push(node)
      const rings = () => wrappers.map((node) => `${getComputedStyle(node).outlineStyle} ${getComputedStyle(node).boxShadow}`)
      const settle = async () => {
        await new Promise((resolve) => setTimeout(resolve, 60))
        await Promise.allSettled(
          document
            .getAnimations()
            .filter((animation) => animation instanceof CSSTransition)
            .map((animation) => animation.finished),
        )
      }
      element.blur()
      await settle()
      const forced = element.closest('.n-field.focus') !== null
      const before = rings()
      element.focus()
      await settle()
      const after = rings()
      return {
        name: element.getAttribute('aria-label') ?? element.labels?.[0]?.textContent?.trim() ?? element.placeholder,
        focused: document.activeElement === element,
        own: getComputedStyle(element).outlineStyle,
        wrapped: forced || after.some((ring, position) => ring !== before[position]),
      }
    })
    if (!result.focused || result.own !== 'none' || !result.wrapped) failures.push(JSON.stringify(result))
  }
  return failures
}

for (const theme of ['light', 'dark']) {
  test.describe(`foco en campos de texto, tema ${theme}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((mode) => localStorage.setItem('nebula-demo-theme', mode), theme)
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto('/')
    })

    for (const view of VIEWS) {
      test(`${view}: un solo anillo, en el envoltorio`, async ({ page }) => {
        await open(page, view)
        const fields = page.locator(TYPABLE)
        expect(await fields.count()).toBeGreaterThanOrEqual(view === 'Catálogo visual' ? 10 : 2)
        expect(await doubleRings(fields)).toEqual([])
      })
    }

    test('formulario y selector de objetos: un solo anillo, en el envoltorio', async ({ page }) => {
      await open(page, 'Proyectos')
      await page.getByRole('button', { name: 'Nuevo proyecto' }).first().click()
      const form = page.locator('.pane:visible form')
      await expect(form).toBeVisible()
      expect(await doubleRings(form.locator(TYPABLE))).toEqual([])
      await form
        .getByRole('button', { name: /^Elegir/ })
        .first()
        .click()
      const picker = page.getByRole('dialog')
      await expect(picker.locator('[data-autofocus]')).toBeFocused()
      expect(await doubleRings(picker.locator(TYPABLE))).toEqual([])
    })
  })
}
