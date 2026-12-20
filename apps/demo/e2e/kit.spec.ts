import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const families = [
  'Fundamentos',
  'Selección',
  'Formularios',
  'Tablas',
  'Listas y árboles',
  'Navegación',
  'Retroalimentación',
  'Gráficas',
  'Indicadores y proceso',
  'Disposición y documento',
  'Planeación y editores',
]

function watchConsole(page: Page): string[] {
  const problems: string[] = []
  page.on('console', (message) => {
    if (!['error', 'warning'].includes(message.type())) return
    if (message.text().includes('execution of microtasks on this page was reordered')) return
    problems.push(message.text())
  })
  page.on('pageerror', (error) => problems.push(error.message))
  return problems
}

async function openKit(page: Page, mobile: boolean) {
  if (mobile) await page.getByRole('button', { name: 'Abrir navegación' }).click()
  await page
    .getByRole('button', { name: 'Catálogo visual' })
    .or(page.getByRole('treeitem', { name: 'Catálogo visual' }))
    .first()
    .click()
}

async function openFamily(page: Page, name: string) {
  const tab = page.locator('.kit-tabs > .pt-strip').getByRole('tab', { name })
  await tab.click()
  await expect(page.locator('.kit-tabs > .pt-panel .kit-family')).toBeVisible()
}

async function audit(page: Page): Promise<string[]> {
  await page.waitForFunction(() =>
    document.getAnimations().every((animation) => animation.playState !== 'running' || animation.effect?.getComputedTiming().iterations === Infinity),
  )
  const { violations } = await new AxeBuilder({ page }).include('.kit-tabs').analyze()
  return violations
    .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
    .map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(' | ')}`)
}

const overflow = (page: Page) =>
  page.locator('.kit-tabs').evaluate((root) => {
    const pane = root.closest('.pane')!
    return pane.scrollWidth - pane.clientWidth
  })

for (const { title, density, dark, width } of [
  { title: 'claro y cómodo', density: 'comfortable', dark: false, width: 1280 },
  { title: 'oscuro y compacto', density: 'compact', dark: true, width: 1280 },
  { title: 'móvil', density: 'comfortable', dark: false, width: 360 },
]) {
  test(`el catálogo recorre todas las familias sin errores ni violaciones (${title})`, async ({ page }) => {
    test.setTimeout(90_000)
    const problems = watchConsole(page)
    await page.setViewportSize({ width, height: 800 })
    await page.goto(`/?density=${density}`)
    if (dark) await page.keyboard.press('t')
    await openKit(page, width < 720)
    for (const family of families) {
      await test.step(family, async () => {
        await openFamily(page, family)
        expect.soft(await audit(page), family).toEqual([])
        expect.soft(await overflow(page), family).toBeLessThanOrEqual(0)
      })
    }
    expect(problems).toEqual([])
  })
}

test('las piezas del catálogo responden al usarlas', async ({ page }) => {
  test.slow()
  const problems = watchConsole(page)
  await page.goto('/')
  await openKit(page, false)

  await page.getByRole('button', { name: 'Ventana flotante' }).click()
  await expect(page.getByRole('dialog', { name: 'Ventana flotante' })).toBeVisible()
  await page.keyboard.press('Escape')

  await openFamily(page, 'Selección')
  await page.getByRole('combobox', { name: 'Cliente' }).pressSequentially('a')
  await page.getByRole('option').first().click()
  await page.getByRole('combobox', { name: 'Responsables' }).click()
  await page.getByRole('option').first().click()
  await page.keyboard.press('Escape')
  await page
    .getByRole('button', { name: /Ubicación/ })
    .or(page.getByRole('combobox', { name: 'Ubicación' }))
    .first()
    .click()
  await page.keyboard.press('Escape')
  await page.locator('input[type="file"]').setInputFiles({ name: 'nota.pdf', mimeType: 'application/pdf', buffer: Buffer.from('nota') })
  await expect(page.getByText('nota.pdf')).toBeVisible()

  await openFamily(page, 'Formularios')
  await page.getByRole('button', { name: 'Simular fallo' }).click()
  const form = page.getByRole('form', { name: 'Contacto de ejemplo' })
  await form.getByRole('textbox', { name: 'Nombre del contacto' }).fill('Al')
  await form.getByRole('button', { name: 'Guardar' }).click()
  await expect(form.getByRole('alert').first()).toBeVisible()

  await page.getByRole('switch', { name: 'Barra de acciones suelta' }).click()
  await expect(page.getByRole('group', { name: 'Acciones del formulario' })).toHaveCount(1)

  await openFamily(page, 'Tablas')
  await page.getByRole('button', { name: 'Varios proyectos' }).click()
  await page.getByRole('table', { name: 'Clientes de ejemplo' }).getByRole('checkbox').nth(1).click()
  await page.getByRole('button', { name: 'Exportar' }).click()

  await openFamily(page, 'Listas y árboles')
  await page.getByRole('treeitem', { name: 'Pasivo' }).click()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('treeitem', { name: 'Proveedores' })).toBeVisible()
  await page
    .getByRole('combobox', { name: 'Cuenta contable' })
    .or(page.getByRole('button', { name: /Cuenta contable/ }))
    .first()
    .click()
  await page.keyboard.press('Escape')

  await openFamily(page, 'Navegación')
  await page.getByRole('button', { name: 'Siguiente', exact: true }).click()
  await page.getByRole('button', { name: 'Más', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Duplicar' }).click()
  await page.getByRole('link', { name: 'Riesgos' }).click()

  await openFamily(page, 'Retroalimentación')
  await page.getByRole('button', { name: 'Cerrar banner' }).click()
  await page.getByRole('button', { name: 'Mostrar el banner otra vez' }).click()
  await page.getByRole('button', { name: '403', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Sin permiso' })).toBeVisible()
  await page.getByRole('button', { name: 'Borrar borrador' }).click()
  await page.getByRole('dialog', { name: '¿Borrar el borrador?' }).getByRole('button', { name: 'Aceptar' }).click()
  await expect(page.getByText('Borrador eliminado')).toBeVisible()
  await page.getByRole('button', { name: 'Renombrar vista' }).click()
  await page.getByRole('dialog', { name: 'Renombrar vista' }).getByRole('textbox').fill('Urgentes')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Urgentes')).toBeVisible()

  const panel = page.locator('.kit-tabs')
  await panel.getByRole('button', { name: 'Monterrey', exact: true }).click()
  await panel.getByRole('button', { name: 'Quitar Monterrey' }).click()
  await expect(panel.getByRole('button', { name: 'Quitar Monterrey' })).toHaveCount(0)
  await expect(panel.getByRole('button', { name: 'Guadalajara', exact: true })).toBeFocused()
  await panel.getByRole('button', { name: 'Quitar Mérida' }).click()
  await expect(panel.getByRole('button', { name: 'Guadalajara', exact: true })).toBeFocused()
  await panel.getByRole('button', { name: 'Quitar Guadalajara' }).click()
  await expect(panel.getByRole('button', { name: 'Restaurar ciudades' })).toBeFocused()
  await panel.getByRole('button', { name: 'Sumar un pendiente' }).click()
  await expect(panel.locator('.counter .bubble').first()).toHaveText('99')
  await panel.getByRole('button', { name: 'Avanzar' }).click()
  await expect(panel.getByRole('progressbar').first()).toHaveAttribute('aria-valuenow', '75')
  await panel.getByRole('button', { name: 'Enviar aviso de ejemplo' }).click()
  await panel.getByRole('button', { name: 'Abrir notificaciones' }).click()
  const tray = page.getByRole('dialog', { name: 'Notificaciones' })
  await expect(tray.getByText('Saldo bajo').first()).toBeVisible()
  await expect
    .poll(() =>
      tray.evaluate((element) => {
        const box = element.getBoundingClientRect()
        return [
          [box.left + box.width / 2, box.top + 8],
          [box.left + box.width / 2, box.bottom - 8],
        ].every(([x, y]) => element.contains(document.elementFromPoint(x, y)))
      }),
    )
    .toBe(true)
  await page.keyboard.press('Escape')

  await panel.getByRole('button', { name: 'Panel a la izquierda' }).click()
  const drawer = page.getByRole('dialog', { name: 'Pedido 1042' })
  await expect(drawer).toBeVisible()
  await drawer.getByRole('button', { name: 'Entendido' }).click()
  await expect(drawer).toHaveCount(0)
  await panel.getByRole('button', { name: 'Ver resumen' }).click()
  await expect(page.getByRole('dialog', { name: 'Contenido emergente' })).toBeVisible()
  await page.keyboard.press('Escape')
  await panel.getByText('Abre sus acciones').click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Duplicar' }).click()
  await expect(page.getByText('Pedido duplicado')).toBeVisible()

  await panel.getByRole('button', { name: 'Abrir hoja' }).click()
  const sheet = page.getByRole('dialog', { name: 'Entrega del pedido 1042' })
  await sheet.getByRole('button', { name: 'Listo' }).click()
  await expect(sheet).toHaveCount(0)
  await panel.getByRole('button', { name: 'Ver fotos' }).click()
  const viewer = page.getByRole('dialog', { name: 'Visor de imágenes' })
  await viewer.getByRole('button', { name: 'Imagen siguiente' }).click()
  await expect(viewer.locator('.lightbox-count')).toHaveText('2 / 2')
  await page.keyboard.press('Escape')
  await expect(viewer).toHaveCount(0)
  await panel.getByRole('button', { name: 'Ver atajos' }).click()
  const help = page.getByRole('dialog', { name: 'Atajos de teclado' })
  await expect(help.getByText('Cambiar de tema')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(help).toHaveCount(0)

  await panel.getByRole('button', { name: 'Abrir ventanas' }).click()
  const pane = page.getByRole('dialog', { name: 'Entrega del viernes' })
  await expect(pane).toHaveAttribute('aria-current', 'true')
  await pane.getByRole('button', { name: 'Cerrar Entrega del viernes' }).click()
  await page.getByRole('button', { name: 'Cerrar Pedido 1042' }).click()
  await expect(page.locator('.win')).toHaveCount(0)
  await panel.getByRole('button', { name: 'Iniciar recorrido' }).click()
  const globe = page.getByRole('dialog', { name: 'Ventanas' })
  await globe.getByRole('button', { name: 'Siguiente' }).click()
  await page.getByRole('dialog', { name: 'Recorrido' }).getByRole('button', { name: 'Finalizar' }).click()
  await expect(page.locator('.nebula-tour-globe')).toHaveCount(0)

  expect(problems).toEqual([])
})

test('en móvil ni las columnas ni los totales de la tabla parten palabras o cifras', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/')
  await openKit(page, true)
  await openFamily(page, 'Tablas')
  const broken = await page.locator('.n-chooser .name, .card.totals dd').evaluateAll((elements) =>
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

for (const { title, width } of [
  { title: 'escritorio', width: 1280 },
  { title: 'móvil', width: 360 },
]) {
  test(`«Ver datos» abre una tabla visible desde la que se elige y no desborda (${title})`, async ({ page }) => {
    test.slow()
    const problems = watchConsole(page)
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await openKit(page, width < 720)
    await openFamily(page, 'Gráficas')
    const toggle = page.getByRole('button', { name: 'Ver datos' }).first()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await toggle.click()
    const table = page.getByRole('table', { name: 'Ventas por producto' })
    await expect(table).toBeVisible()
    await table.getByRole('button').first().click()
    expect(await audit(page)).toEqual([])
    expect(await overflow(page)).toBeLessThanOrEqual(0)
    await page.getByRole('button', { name: 'Ocultar datos' }).first().click()
    await expect(page.getByRole('button', { name: 'Ver datos' }).first()).toHaveAttribute('aria-expanded', 'false')
    await expect(table.locator('xpath=..')).toHaveClass(/sr-only/)
    expect(problems).toEqual([])
  })
}

test('el hilo de comentarios del catálogo menciona, responde y publica sin guardar nada en la librería', async ({ page }) => {
  const problems = watchConsole(page)
  await page.goto('/')
  await openKit(page, false)
  await openFamily(page, 'Indicadores y proceso')
  const panel = page.locator('.kit-tabs')
  await expect(panel.getByRole('table', { name: 'Comparación de valores' })).toBeVisible()
  await expect(panel.getByRole('heading', { name: '18 de noviembre de 2026' })).toBeVisible()
  const thread = panel.getByRole('region', { name: 'Comentarios' })
  await thread.getByRole('textbox', { name: 'Comentario nuevo' }).click()
  await page.keyboard.type('Gracias @ma')
  await expect(thread.getByRole('listbox', { name: 'Menciones' }).getByRole('option')).toHaveCount(2)
  await page.keyboard.press('Enter')
  await page.keyboard.type('por todo')
  await thread.getByRole('button', { name: 'Enviar', exact: true }).click()
  await expect(thread.locator('.body').last()).toContainText('Gracias @Marta Ríos por todo')
  await thread.getByRole('button', { name: 'Responder a Ana Pérez' }).click()
  await page.keyboard.type('Listo')
  await thread.getByRole('button', { name: 'Enviar respuesta' }).click()
  await expect(thread.locator('ul.replies').first().locator('.body').last()).toHaveText('Listo')
  await thread.locator('input[type="file"]').setInputFiles({ name: 'nota.pdf', mimeType: 'application/pdf', buffer: Buffer.from('nota') })
  await expect(thread.getByText('nota.pdf')).toBeVisible()
  expect(problems).toEqual([])
})

test('el catálogo muestra la disposición, imprime y navega un PDF de ejemplo', async ({ page }) => {
  const problems = watchConsole(page)
  await page.addInitScript(() => {
    const calls = { count: 0 }
    Object.assign(window, { __printCalls: calls })
    window.print = () => {
      calls.count += 1
    }
  })
  await page.goto('/')
  await openKit(page, false)
  await openFamily(page, 'Disposición y documento')
  const panel = page.locator('.kit-tabs')
  await expect(panel.getByRole('region', { name: 'Libro de movimientos' })).toBeVisible()
  await expect(panel.getByRole('separator').first()).toBeVisible()
  await expect(panel.locator('kbd').first()).toBeVisible()

  await panel.getByRole('button', { name: 'Imprimir' }).click()
  await expect.poll(() => page.evaluate(() => (window as unknown as { __printCalls: { count: number } }).__printCalls.count)).toBe(1)
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')))
  await expect(page.locator('html')).not.toHaveAttribute('data-nebula-printing', '')

  const viewer = panel.getByRole('region', { name: 'Informe de ejemplo' })
  await expect(viewer.locator('.status')).toHaveText('Página 1 de 3', { timeout: 20_000 })
  await viewer.getByRole('button', { name: 'Página siguiente' }).click()
  await expect(viewer.locator('.status')).toHaveText('Página 2 de 3')
  expect(problems).toEqual([])
})

test('el Gantt del catálogo mueve una tarea con el teclado y gestiona dependencias sin arrastrar', async ({ page }) => {
  const problems = watchConsole(page)
  await page.goto('/')
  await openKit(page, false)
  await openFamily(page, 'Planeación y editores')
  const chart = page.getByRole('region', { name: 'Plan de implantación' })
  const bars = chart.locator('.bar-wrapper')
  await expect(bars).toHaveCount(6)
  await bars.first().focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByText('analisis: 2026-11-17 a 2026-11-21')).toBeVisible()
  await expect(chart.locator('[aria-live="polite"]')).toHaveText('Análisis de requisitos: del 17 nov 2026 al 21 nov 2026')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await chart.getByRole('button', { name: 'Quitar dependencia de Análisis de requisitos' }).click()
  await expect(page.getByText('diseno ya no depende de analisis')).toBeVisible()
  await chart.getByRole('radio', { name: 'Mes' }).click()
  await expect(chart.locator('.upper-text').first()).toBeVisible()
  expect(problems).toEqual([])
})

test('la agenda cambia de vista y elige un evento, y el organigrama se contrae con el teclado', async ({ page }) => {
  const problems = watchConsole(page)
  await page.goto('/')
  await openKit(page, false)
  await openFamily(page, 'Planeación y editores')
  const agenda = page.getByRole('region', { name: 'Salas de la semana' })
  await expect(agenda.getByRole('columnheader')).toHaveCount(8)
  await agenda.getByRole('radio', { name: 'Día' }).click()
  await expect(agenda.getByRole('columnheader')).toHaveCount(21)
  await agenda.getByRole('radio', { name: 'Semana' }).click()
  await agenda.getByRole('button', { name: /^Pruebas de carga/ }).click()
  await expect(page.getByText('Evento elegido: e4')).toBeVisible()
  const chart = page.getByRole('tree', { name: 'Equipo directivo' })
  await expect(chart.getByRole('treeitem')).toHaveCount(7)
  await chart.getByRole('treeitem', { name: /Beto Soto/ }).focus()
  await page.keyboard.press('ArrowLeft')
  await expect(chart.getByRole('treeitem')).toHaveCount(5)
  await page.keyboard.press('Enter')
  await expect(page.getByText('Nodo elegido: tec')).toBeVisible()
  expect(problems).toEqual([])
})

test('el editor de texto aplica negrita y rechaza enlaces javascript:, y el de flujos añade, conecta y borra con teclado', async ({ page }) => {
  const problems = watchConsole(page)
  await page.goto('/')
  await openKit(page, false)
  await openFamily(page, 'Planeación y editores')
  const editor = page.getByRole('region', { name: 'Editor de texto enriquecido' }).or(page.locator('section.rte')).first()
  const content = editor.getByRole('textbox', { name: 'Acta de la reunión' })
  await expect(content).toContainText('Se acordó priorizar')
  await content.click()
  await page.keyboard.press('Control+End')
  await editor.getByRole('button', { name: 'Negrita' }).click()
  await expect(content).toBeFocused()
  await page.keyboard.type('Cierre')
  await expect(content.locator('strong').last()).toHaveText('Cierre')
  await editor.getByRole('button', { name: 'Enlace' }).click()
  await editor.getByRole('textbox', { name: 'Dirección del enlace' }).fill('javascript:alert(1)')
  await editor.getByRole('button', { name: 'Aplicar' }).click()
  await expect(editor.getByText('Solo se admiten direcciones http, https y mailto')).toBeVisible()
  await expect(content.locator('a[href^="javascript"]')).toHaveCount(0)
  const flow = page.getByRole('region', { name: 'Flujo de aprobación' })
  await expect(flow.locator('.vue-flow__node')).toHaveCount(3)
  await flow.getByRole('button', { name: 'Añadir nodo' }).click()
  await expect(flow.locator('.vue-flow__node')).toHaveCount(4)
  await expect(page.getByText('4 nodos y 2 conexiones')).toBeVisible()
  await flow.locator('.vue-flow__node').first().focus()
  await page.keyboard.press('c')
  await flow.locator('.vue-flow__node').nth(2).focus()
  await page.keyboard.press('c')
  await expect(page.getByText('4 nodos y 3 conexiones')).toBeVisible()
  await page.keyboard.press('Delete')
  await expect(page.getByText('3 nodos y 1 conexiones')).toBeVisible()
  expect(problems).toEqual([])
})

test('las tablas de gran volumen del catálogo virtualizan, resumen y capturan renglones', async ({ page }) => {
  const problems = watchConsole(page)
  await page.goto('/')
  await openKit(page, false)
  await openFamily(page, 'Tablas')
  const virtual = page.getByRole('grid', { name: 'Movimientos de ejemplo' })
  await expect(virtual).toHaveAttribute('aria-rowcount', '10001')
  expect(await virtual.locator('.item').count()).toBeLessThanOrEqual(40)
  await virtual.evaluate((element) => (element.scrollTop = element.scrollHeight))
  await expect(virtual.locator('.item').last()).toHaveAttribute('aria-rowindex', '10001')

  const pivot = page.getByRole('table', { name: 'Ventas por sector, año y trimestre' })
  await expect(pivot.locator('thead th').filter({ hasText: '2025 / T1' })).toHaveCount(1)
  const before = await pivot.locator('tbody tr').first().innerText()
  await page.getByRole('button', { name: /Operación/ }).click()
  await page.getByRole('option', { name: 'Conteo' }).click()
  await expect(pivot.locator('tbody tr').first()).not.toHaveText(before)

  const lines = page.getByRole('grid', { name: 'Renglones de la cotización' })
  const total = lines.locator('.foot')
  await lines.locator('[data-cell="0-2"]').click()
  await lines.locator('[data-cell="0-2"] input').fill('4')
  await page.keyboard.press('Enter')
  await expect(lines.locator('[data-cell="0-4"]')).toContainText('7,200.00')
  await expect(total).toContainText('$22,800.00')
  await lines.locator('[data-cell="0-0"]').focus()
  await page.keyboard.press('Enter')
  await lines.locator('[data-cell="0-0"] input').fill('')
  await expect(lines.locator('[data-cell="0-0"]')).toContainText('Este campo es obligatorio')
  await page.getByRole('button', { name: 'Agregar renglón' }).click()
  await expect(lines.locator('.item')).toHaveCount(3)
  expect(problems).toEqual([])
})

test('el tablero de widgets del catálogo se reorganiza solo en edición y la paleta abre con Ctrl+K', async ({ page }) => {
  const problems = watchConsole(page)
  await page.goto('/')
  await openKit(page, false)
  await openFamily(page, 'Indicadores y proceso')
  const board = page.getByRole('region', { name: 'Panel de control de ejemplo' })
  const sales = board.locator('[data-widget="ventas"]')
  await expect(board.locator('.grip')).toHaveCount(0)
  await board.getByRole('button', { name: 'Editar disposición' }).click()
  await sales.focus()
  await page.keyboard.press('ArrowRight')
  await expect(board.getByRole('status')).toContainText('Ventas está en la columna 2')
  await page.keyboard.press('Escape')
  await expect(board.locator('.grip')).toHaveCount(0)
  await expect(sales).toHaveCSS('grid-column-start', '1')

  await openFamily(page, 'Navegación')
  await page.keyboard.press('Control+k')
  const palette = page.getByRole('dialog', { name: 'Paleta de comandos' })
  await expect(palette).toBeVisible()
  await palette.getByRole('combobox').fill('Acme')
  await expect(palette.getByRole('option')).toHaveCount(0)
  await palette.getByRole('combobox').fill('proyectos')
  await expect(palette.getByRole('option').first()).toContainText('Proyectos')
  await page.keyboard.press('Escape')
  await expect(palette.getByRole('combobox')).toHaveValue('')
  await page.keyboard.press('Escape')
  await expect(palette).toHaveCount(0)
  await expect(page.locator('#topsearch')).toBeVisible()

  await page.keyboard.press('Control+k')
  await palette.getByRole('combobox').fill('proyectos')
  await page.keyboard.press('Enter')
  await expect(palette).toHaveCount(0)
  await expect(page.locator('.views .pane:not([inert])')).toBeFocused()
  expect(problems).toEqual([])
})
