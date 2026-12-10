import { expect, test, type Locator, type Page } from '@playwright/test'
import { ringSuite } from './suites'
import { auditFailures, auditStory, measureContrast } from './a11y'
import { applyCombo, buildMatrix } from './matrix'
import { meetsContrast } from '../src/utils/quality/contrast'

const ESTADOS = ['reposo', 'hover', 'presionado', 'foco', 'deshabilitado', 'cargando']
const ESTADOS_MEDIDOS = ESTADOS.filter((estado) => estado !== 'deshabilitado')
const REDUCED_MS = 0.01
const url = (storyId: string, variant: string) => `/__sandbox.html?storyId=${storyId}&variantId=${variant}`

async function open(page: Page, storyId: string, variant: string): Promise<Locator> {
  await page.goto(url(storyId, variant))
  const root = page.getByTestId('story-root')
  await expect(root).toBeVisible()
  return root
}

async function ratiosOf(page: Page, locators: Locator, kind: 'texto' | 'icono' | 'foco'): Promise<number[]> {
  const total = await locators.count()
  const ratios: number[] = []
  for (let index = 0; index < total; index += 1) ratios.push(await measureContrast(page, locators.nth(index), kind))
  return ratios
}

function expectAll(ratios: number[], kind: 'texto' | 'icono' | 'foco', expected: number): void {
  expect(ratios).toHaveLength(expected)
  for (const ratio of ratios) expect(meetsContrast(ratio, kind), `razon ${ratio.toFixed(2)}`).toBe(true)
}

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@a11y nbutton-${estado} ${combo.id} sin violaciones axe`, async ({ page }) => {
      const result = await auditStory(page, url('nbutton', `nbutton-${estado}`), combo)
      expect(auditFailures(result, true)).toEqual([])
    })
  }
}

for (const estado of ESTADOS_MEDIDOS) {
  for (const combo of buildMatrix()) {
    test(`@a11y nbutton-${estado} ${combo.id} contraste`, async ({ page }) => {
      const root = await open(page, 'nbutton', `nbutton-${estado}`)
      await applyCombo(page, combo)
      await page.evaluate(() => Promise.allSettled(document.getAnimations().filter((animation) => animation instanceof CSSTransition).map((animation) => animation.finished)))
      expectAll(await ratiosOf(page, root.locator('.btn-label'), 'texto'), 'texto', 8)
      if (estado !== 'cargando') expectAll(await ratiosOf(page, root.locator('.btn-icon'), 'icono'), 'icono', 2)
      if (estado === 'foco') expectAll(await ratiosOf(page, root.locator('.btn.f-focus'), 'foco'), 'foco', 10)
    })
  }
}

for (const combo of buildMatrix()) {
  test(`@a11y nbutton Tab enfoca el primer boton con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await open(page, 'nbutton', 'nbutton-reposo')
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    const first = root.locator('.btn').first()
    await expect(first).toBeFocused()
    const outline = await first.evaluate((element) => {
      const style = getComputedStyle(element)
      return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) }
    })
    expect(outline.style).toBe('solid')
    expect(outline.width).toBeGreaterThanOrEqual(2)
    expect(meetsContrast(await measureContrast(page, first, 'foco'), 'foco')).toBe(true)
  })
}

for (const key of ['Enter', 'Space']) {
  test(`@a11y nbutton ${key} dispara click`, async ({ page }) => {
    const root = await open(page, 'nbutton', 'nbutton-reposo')
    const first = root.locator('.btn').first()
    await first.evaluate((element) => {
      const target = element as HTMLElement & { clicks?: number }
      target.clicks = 0
      target.addEventListener('click', () => {
        target.clicks = (target.clicks ?? 0) + 1
      })
    })
    await first.focus()
    await page.keyboard.press(key)
    expect(await first.evaluate((element) => (element as HTMLElement & { clicks?: number }).clicks)).toBe(1)
  })
}

test('@a11y nbutton solo-icono expone aria-label', async ({ page }) => {
  const root = await open(page, 'nbutton', 'nbutton-reposo')
  const iconOnly = root.locator('.btn.round')
  await expect(iconOnly).toHaveCount(2)
  for (let index = 0; index < 2; index += 1) await expect(iconOnly.nth(index)).toHaveAttribute('aria-label', 'Agregar')
})

test('@a11y fixture solo-icono sin etiqueta falla button-name', async ({ page }) => {
  const result = await auditStory(page, url('fixture-sin-etiqueta', 'fixture-sin-etiqueta-reposo'))
  expect(result.violations.map((violation) => violation.id)).toContain('button-name')
  expect(auditFailures(result, true)).not.toEqual([])
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y nbutton movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await open(page, 'nbutton', 'nbutton-reposo')
    await applyCombo(page, combo)
    const durations = await root.locator('.btn, .btn-icon').evaluateAll((elements) =>
      elements.flatMap((element) =>
        getComputedStyle(element).transitionDuration.split(',').map((value) => {
          const text = value.trim()
          return text.endsWith('ms') ? parseFloat(text) : parseFloat(text) * 1000
        }),
      ),
    )
    expect(durations.length).toBeGreaterThan(0)
    for (const duration of durations) expect(duration).toBeLessThanOrEqual(REDUCED_MS)
  })
}

test('@a11y fixture con texto atenuado queda bajo 4.5', async ({ page }) => {
  const root = await open(page, 'fixture-contraste-bajo', 'fixture-contraste-bajo-reposo')
  const ratio = await measureContrast(page, root.locator('.texto'), 'texto')
  expect(ratio).toBeLessThan(4.5)
  expect(meetsContrast(ratio, 'texto')).toBe(false)
})

for (const theme of ['light', 'dark'] as const) {
  const combo = buildMatrix().find((item) => item.theme === theme && item.density === 'comfortable' && item.motion === 'normal')!
  test(`@a11y boton sobre blur legible ${combo.id}`, async ({ page }) => {
    const root = await open(page, 'boton-sobre-blur', 'boton-sobre-blur-legible')
    await applyCombo(page, combo)
    expectAll(await ratiosOf(page, root.locator('.glass-text'), 'texto'), 'texto', 1)
    expectAll(await ratiosOf(page, root.locator('.btn-label'), 'texto'), 'texto', 1)
    expectAll(await ratiosOf(page, root.locator('.btn-icon'), 'icono'), 'icono', 1)
  })
}

test('@a11y boton sobre blur con transparencia excesiva incumple en claro', async ({ page }) => {
  const root = await open(page, 'boton-sobre-blur', 'boton-sobre-blur-excesiva')
  const combo = buildMatrix().find((item) => item.theme === 'light' && item.density === 'comfortable' && item.motion === 'normal')!
  await applyCombo(page, combo)
  const ratio = await measureContrast(page, root.locator('.glass-text'), 'texto')
  expect(ratio).toBeLessThan(4.5)
})

ringSuite('nbutton', [
  { variant: 'reposo', targets: [{ selector: '.v-bordered:not(.danger)', count: 4 }, { selector: '.v-bordered.danger', count: 1 }, { selector: '.v-filled:not(.danger)', count: 4 }] },
  { variant: 'presionado', targets: [{ selector: '.v-bordered:not(.danger)', count: 4 }, { selector: '.v-filled:not(.danger)', count: 4 }] },
  { variant: 'cargando', targets: [{ selector: '.v-filled:not(.danger)', count: 4 }] },
])
