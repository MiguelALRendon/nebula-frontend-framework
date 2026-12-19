import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

async function go(page: Page, name: string) {
  await page
    .locator('.n-sidebar')
    .getByRole('button', { name, exact: true })
    .or(page.locator('.n-sidebar').getByRole('treeitem', { name, exact: true }))
    .first()
    .click()
}

const pane = (page: Page) => page.locator('.pane:not([inert])')
const selectionBar = (page: Page) => page.getByRole('toolbar', { name: 'Acciones sobre la selección' })
const spill = (target: Locator) => target.evaluate((element) => element.scrollWidth - element.clientWidth)

async function openFirstProject(page: Page) {
  await go(page, 'Proyectos')
  await pane(page).locator('tbody tr .nm b').first().click()
  await expect(pane(page).getByRole('button', { name: 'Editar', exact: true })).toBeVisible()
}

async function renameProject(page: Page, name: string) {
  await pane(page).getByRole('button', { name: 'Editar', exact: true }).click()
  await pane(page)
    .getByRole('textbox', { name: /Nombre del proyecto/ })
    .fill(name)
  await pane(page).getByRole('button', { name: 'Guardar cambios' }).first().click()
}

test('la barra de selección se oculta al cambiar de vista y al ocultar las filas con la búsqueda', async ({ page }) => {
  await page.goto('/')
  await go(page, 'Proyectos')
  await pane(page)
    .getByRole('checkbox', { name: /Seleccionar/ })
    .nth(1)
    .click()
  await expect(selectionBar(page)).toBeVisible()
  await pane(page).getByRole('searchbox', { name: 'Buscar proyectos' }).fill('no existe ninguno')
  await expect(selectionBar(page)).toBeHidden()
  await pane(page).getByRole('searchbox', { name: 'Buscar proyectos' }).fill('')
  await expect(selectionBar(page)).toBeVisible()
  await go(page, 'Inicio')
  await expect(selectionBar(page)).toBeHidden()
})

test('la barra flotante del catálogo se oculta al salir del catálogo', async ({ page }) => {
  await page.goto('/')
  await go(page, 'Catálogo visual')
  await pane(page).getByRole('button', { name: 'Barra flotante' }).click()
  await expect(selectionBar(page)).toBeVisible()
  await go(page, 'Inicio')
  await expect(selectionBar(page)).toBeHidden()
})

test('a 360 px la barra de selección ocupa el ancho y queda pegada abajo', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Abrir navegación' }).click()
  await page
    .getByRole('button', { name: 'Proyectos', exact: true })
    .or(page.getByRole('treeitem', { name: 'Proyectos', exact: true }))
    .first()
    .click()
  await pane(page)
    .getByRole('checkbox', { name: /Seleccionar/ })
    .first()
    .click()
  await expect.poll(async () => (await selectionBar(page).boundingBox())!.width).toBeGreaterThan(300)
  const box = (await selectionBar(page).boundingBox())!
  expect(box.height).toBeLessThan(150)
  expect(800 - box.y - box.height).toBeLessThanOrEqual(16)
})

test('la pestaña y las migas toman el nombre nuevo y ningún texto largo desborda', async ({ page }) => {
  const long = 'Ñ'.repeat(80)
  await page.goto('/')
  await openFirstProject(page)
  await renameProject(page, long)
  const toast = page.locator('.toast').first()
  await expect(toast).toBeVisible()
  expect(await spill(toast)).toBeLessThanOrEqual(0)
  await expect(page.getByRole('tab', { name: long })).toBeVisible()
  await expect(pane(page).getByRole('heading', { level: 2, name: long })).toBeVisible()
  expect(await spill(pane(page))).toBeLessThanOrEqual(0)
  await page.locator('.n-topbar').getByRole('link', { name: 'Proyectos' }).click()
  await expect(pane(page).getByRole('heading', { name: 'Proyectos', exact: true })).toBeVisible()
  expect(await spill(pane(page).locator('table').locator('..'))).toBeLessThanOrEqual(0)
})

test('el nombre del proyecto admite como máximo 80 caracteres', async ({ page }) => {
  await page.goto('/')
  await openFirstProject(page)
  await renameProject(page, 'a'.repeat(81))
  await expect(pane(page).getByText('Usa como máximo 80 caracteres.')).toBeVisible()
})

test('un comentario, una etiqueta y una búsqueda sin espacios no desbordan', async ({ page }) => {
  await page.goto('/')
  await go(page, 'Actividad')
  await pane(page)
    .getByPlaceholder(/Comparte una actualización/)
    .fill('W'.repeat(200))
  await pane(page).getByRole('button', { name: 'Publicar' }).click()
  await expect(pane(page).locator('blockquote').first()).toBeVisible()
  expect(await spill(pane(page))).toBeLessThanOrEqual(0)

  await page.locator('#topsearch').fill('Z'.repeat(120))
  const results = page.locator('.tb-results')
  await expect(results).toBeVisible()
  expect(await spill(results)).toBeLessThanOrEqual(0)
  await page.keyboard.press('Escape')

  await go(page, 'Catálogo visual')
  await page.locator('.kit-tabs > .pt-strip').getByRole('tab', { name: 'Selección' }).click()
  const tags = pane(page).getByRole('textbox', { name: 'Etiquetas' })
  await tags.fill('Q'.repeat(120))
  await tags.press('Enter')
  expect(await spill(pane(page))).toBeLessThanOrEqual(0)
  const chip = pane(page).locator('.tag-chip', { hasText: 'QQQ' }).first()
  const field = chip.locator('xpath=ancestor::*[contains(@class, "tg-field")]')
  expect(await spill(field)).toBeLessThanOrEqual(0)
})

test('el enlace externo del catálogo se abre en otra pestaña', async ({ page }) => {
  await page.goto('/')
  await go(page, 'Catálogo visual')
  await page.locator('.kit-tabs > .pt-strip').getByRole('tab', { name: 'Navegación' }).click()
  await expect(pane(page).getByRole('link', { name: /Enlace externo/ })).toHaveAttribute('target', '_blank')
})

test('los resultados de la búsqueda superior se recorren con las flechas', async ({ page }) => {
  await page.goto('/')
  const search = page.locator('#topsearch')
  await search.fill('a')
  const hits = page.locator('.tb-results .hit')
  await search.press('ArrowDown')
  await expect(hits.first()).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(hits.nth(1)).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowUp')
  await expect(search).toBeFocused()
  await search.press('ArrowUp')
  await expect(hits.last()).toBeFocused()
})

test('las barras de acciones ocupan solo el contenido y no se tapan', async ({ page }) => {
  await page.goto('/')
  await go(page, 'Catálogo visual')
  await page.locator('.kit-tabs > .pt-strip').getByRole('tab', { name: 'Formularios' }).click()
  const bars = pane(page).getByRole('group', { name: 'Acciones del formulario' })
  await expect(bars).toHaveCount(1)
  await page.waitForFunction(() =>
    document.getAnimations().every((animation) => animation.playState !== 'running' || animation.effect?.getComputedTiming().iterations === Infinity),
  )
  const sidebar = (await page.locator('.n-sidebar').boundingBox())!
  const content = (await page.locator('.app-content').boundingBox())!
  const bar = (await bars.first().boundingBox())!
  expect(bar.x).toBeGreaterThanOrEqual(sidebar.x + sidebar.width)
  expect(bar.x + bar.width).toBeLessThanOrEqual(content.x + content.width + 1)
})

test('desde un detalle las migas devuelven a la lista', async ({ page }) => {
  await page.goto('/')
  await openFirstProject(page)
  const crumbs = page.locator('.n-topbar').getByRole('navigation')
  await expect(crumbs).toContainText('Gestión')
  await crumbs.getByRole('link', { name: 'Proyectos' }).click()
  await expect(pane(page).getByRole('heading', { name: 'Proyectos', exact: true })).toBeVisible()
})

test('cambiar estado desde el menú contextual se ancla al botón', async ({ page }) => {
  await page.goto('/')
  await openFirstProject(page)
  await pane(page).getByRole('heading', { level: 2 }).click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Cambiar estado' }).click()
  const menu = page.getByRole('menu', { name: 'Cambiar estado' })
  await expect(menu).toBeVisible()
  const button = (await pane(page).getByRole('button', { name: 'Estado', exact: true }).boundingBox())!
  await expect.poll(async () => Math.abs((await menu.boundingBox())!.y - button.y - button.height - 8)).toBeLessThanOrEqual(2)
})

test('el constructor de consultas no filtra hasta pulsar Aplicar', async ({ page }) => {
  await page.goto('/')
  await go(page, 'Proyectos')
  const summary = pane(page).locator('.page-head p')
  const all = await summary.innerText()
  await pane(page).getByRole('button', { name: 'Consulta' }).click()
  const builder = pane(page).getByRole('group', { name: 'Constructor de consultas' })
  await builder.getByRole('button', { name: 'Agregar condición' }).click()
  await builder.getByRole('button', { name: /^Valor/ }).click()
  await page.getByRole('option', { name: 'En riesgo' }).click()
  await expect(summary).toHaveText(all)
  await pane(page).getByRole('button', { name: 'Aplicar' }).click()
  await expect(summary).not.toHaveText(all)
})

test('en móvil el constructor de consultas filtra al pulsar Aplicar en su panel', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Abrir navegación' }).click()
  await page
    .getByRole('button', { name: 'Proyectos', exact: true })
    .or(page.getByRole('treeitem', { name: 'Proyectos', exact: true }))
    .first()
    .click()
  const summary = pane(page).locator('.page-head p')
  const all = await summary.innerText()
  await pane(page).getByRole('button', { name: 'Consulta' }).click()
  await pane(page).getByRole('button', { name: 'Editar consulta' }).click()
  const panel = page.getByRole('dialog', { name: 'Editar consulta' })
  await panel.getByRole('button', { name: 'Agregar condición' }).click()
  await panel.getByRole('button', { name: /^Valor/ }).click()
  await page.getByRole('option', { name: 'En riesgo' }).click()
  await expect(summary).toHaveText(all)
  await panel.getByRole('button', { name: 'Aplicar' }).click()
  await expect(summary).not.toHaveText(all)
})

test('los nombres de proyecto habituales no se parten a media palabra', async ({ page }) => {
  await page.goto('/')
  await go(page, 'Proyectos')
  const names = pane(page).locator('tbody tr .nm b')
  await expect(names.first()).toBeVisible()
  const broken = await names.evaluateAll((elements) =>
    elements.flatMap((element) => {
      const text = element.firstChild as Text
      return [...text.data.matchAll(/\S+/g)].flatMap((word) => {
        const range = document.createRange()
        range.setStart(text, word.index)
        range.setEnd(text, word.index + word[0].length)
        return range.getClientRects().length > 1 ? [word[0]] : []
      })
    }),
  )
  expect(broken).toEqual([])
})

for (const width of [1280, 360]) {
  test(`las tarjetas de Inicio son indicadores de la librería con sus datos y sin desbordar (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const stats = pane(page).locator('article.stat')
    await expect(stats).toHaveCount(4)
    await expect(stats.locator('.k')).toHaveText(['Proyectos activos', 'Tareas hechas · semana', 'Ingreso recurrente', 'Entregas a tiempo'])
    await expect(stats.nth(1).locator('.sp')).toHaveCount(1)
    await expect(stats.nth(2).getByRole('progressbar', { name: 'Avance de la meta mensual' })).toBeVisible()
    await expect(stats.nth(3).locator('.num')).toHaveText('91%')
    for (const stat of await stats.all()) expect(await spill(stat)).toBeLessThanOrEqual(0)
    expect(await spill(pane(page).locator('.grid').first())).toBeLessThanOrEqual(0)
    const { violations } = await new AxeBuilder({ page }).include('article.stat').analyze()
    expect(violations.filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')).toEqual([])
  })
}

test('los porcentajes de Inicio siguen la región pedida', async ({ page }) => {
  await page.goto('/?region=us&locale=en')
  const main = page.locator('.pane:not([inert])')
  await expect(main.getByText('+12%', { exact: true })).toBeVisible()
  await expect(main.getByText('82% de la meta')).toBeVisible()
  await expect(main.getByText('91%', { exact: true })).toBeVisible()
})

test('los textos con cifras de Inicio salen del diccionario en español e inglés', async ({ page }) => {
  await page.goto('/?region=mx&locale=es')
  const main = page.locator('.pane:not([inert])')
  await expect(main.getByText('+3 este mes', { exact: true })).toBeVisible()
  await expect(main.getByText(/pts vs\. octubre/)).toBeVisible()
  await expect(main.getByText('Últimos 6 meses', { exact: true })).toBeVisible()
  await expect(main.getByText(/Tienes .* tareas.* que vencen esta semana y .* proyectos.* que necesitan atención\./)).toBeVisible()
  await page.goto('/?region=us&locale=en')
  await expect(main.getByText('+3 this month', { exact: true })).toBeVisible()
  await expect(main.getByText(/pts vs\. October/)).toBeVisible()
  await expect(main.getByText('Last 6 months', { exact: true })).toBeVisible()
  await expect(main.getByText(/You have .* tasks.* due this week and .* projects.* that need attention\./)).toBeVisible()
})

test('Estadísticas y Preferencias formatean unidades y horas con la región y el idioma', async ({ page }) => {
  await page.goto('/?region=us&locale=en')
  await go(page, 'Estadísticas')
  await expect(pane(page).getByText('+35% in 6 months', { exact: true })).toBeVisible()
  await expect(pane(page).getByText(/USD \/ month/)).toBeVisible()
  await go(page, 'Preferencias')
  await expect(pane(page).getByText(/Mondays at 8:00\s?AM\./)).toBeVisible()
})
