import { expect, test, type Locator } from '@playwright/test'
import { openServiceDialog } from './dialogSuites'
import { openVariant } from './helpers'

const UNBROKEN = 'Renovarcertificado'.repeat(6)

const excess = (buttons: Locator) =>
  buttons.evaluateAll((elements) =>
    elements.reduce((worst, element) => {
      const frame = element.parentElement!.getBoundingClientRect()
      const box = element.getBoundingClientRect()
      return Math.max(worst, box.right - Math.min(frame.right, window.innerWidth), element.scrollWidth - element.clientWidth)
    }, 0),
  )

for (const [storyId, variant] of [
  ['nebulaalert', 'info'],
  ['nebulabanner', 'info'],
  ['nebularesult', '404'],
] as const) {
  test(`@browsers ${storyId} un botón de acción sin espacios no desborda a 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    const root = await openVariant(page, storyId, `${storyId}-${variant}`)
    const buttons = root.locator('.action .btn, .actions .btn')
    await buttons
      .locator('.btn-label')
      .first()
      .evaluate((element, text) => (element.textContent = text), UNBROKEN)
    expect(await excess(buttons)).toBeLessThanOrEqual(1)
  })
}

test('@browsers nebulaconfirm con un título muy largo deja botones y cierre dentro de 320x568', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const dialog = await openServiceDialog(page, 'nebulaconfirm', 'basico')
  await dialog.locator('.dh h3').evaluate((element, text) => (element.textContent = text), 'Título larguísimo de confirmación '.repeat(30))
  const frame = (await dialog.boundingBox())!
  for (const button of await dialog.getByRole('button').all()) {
    const box = (await button.boundingBox())!
    expect(box.y).toBeGreaterThanOrEqual(frame.y)
    expect(box.y + box.height).toBeLessThanOrEqual(Math.min(frame.y + frame.height, 568))
    expect(box.x + box.width).toBeLessThanOrEqual(320)
  }
})

const CASES = [
  ['nebulaemptystate', 'vacia', '.n-empty .btn', ''],
  ['nebulapageheader', 'default', '.ph-actions .btn', ''],
  ['nebuladialog', 'con-pie', '.df .btn', ''],
  ['nebulafloatingwindow', 'con-pie', '.df .btn', ''],
  ['nebulaformactions', 'dirty', '.btn', ''],
  ['nebulalistitem', 'completa', '.li-actions .btn', ''],
  ['nebulatopbar', 'acciones', '.tb-end .btn', ''],
  ['nebulatable', 'movil', '.actions .btn', ''],
  ['nebulatable', 'acciones', '.actions .btn', ''],
] as const

const measure = (button: Locator, text: string) =>
  button.evaluate((element, long) => {
    element.classList.remove('round')
    const label = element.querySelector('.btn-label') ?? element.appendChild(Object.assign(document.createElement('span'), { className: 'btn-label' }))
    label.textContent = long
    const frame = element.closest('[role="dialog"]') ?? document.querySelector('[data-testid="story-root"]')!
    const box = element.getBoundingClientRect()
    return Math.max(box.right - Math.min(frame.getBoundingClientRect().right, window.innerWidth), element.scrollWidth - element.clientWidth)
  }, text)

for (const [storyId, variant, selector] of CASES) {
  test(`@browsers ${storyId}-${variant} un botón de texto sin espacios en sus acciones no desborda a 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    const root = await openVariant(page, storyId, `${storyId}-${variant}`)
    if (selector.startsWith('.df')) await expect(page.getByRole('dialog')).toBeVisible()
    const button = (selector.startsWith('.df') ? page.getByRole('dialog') : root).locator(selector).first()
    await expect(button).toBeAttached({ timeout: 3000 })
    expect(await measure(button, UNBROKEN)).toBeLessThanOrEqual(1)
  })
}
