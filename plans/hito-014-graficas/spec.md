# Spec — HITO-014 Gráficas

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula` (`bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md`, US-039 en :934, US-040 en :958, US-041 en :982, US-042 en :1007); el agrupamiento es propuesta del planner confirmada por el usuario.

## Problema

El generador de interfaces del ERP necesita presentar series, comparaciones, metas, etapas, variaciones, distribuciones, jerarquias y comparaciones multivariables. Hoy `@nebulafrw/ui` solo tiene cuatro graficas (AreaChart, BarChart, DonutChart y Sparkline en `packages/ui/src/charts/`) y ninguna cubre estos casos. Este hito crea 14 componentes nuevos de la familia FEAT-007, de NebulaLineChart a NebulaChartLegend. Las graficas son totalmente personalizables: aceptan mas de cinco colores y mas puntos, cada uno con su propio color (biblia, `entendimiento.md:111`).

## Dependencias de hitos previos

HITO-001, HITO-002 y HITO-003 — detener si no estan cerrados. Precondiciones comprobables:

- HITO-001: existen `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md`, y el checklist esta aprobado (AC-066.2). supuesto — verificar: HITO-001 cerrado y checklist aprobado (AC-066.2); si no, detener.
- HITO-002: existen `useI18n` y los diccionarios `es`/`en` (`packages/ui/src/utils/i18n.ts`), el formato regional (`packages/ui/src/utils/region.ts`, con `useRegion`, `formatNumber` y `formatDate`), `resolveStatus`/`hasStatus`, la clase `.n-num` y la densidad por `data-density` con `--tap` (firmas en `plans/hito-002-requisitos-comunes/design.md`).
- HITO-003: happy-dom y `@vue/test-utils` instalados (hoy `packages/ui/vitest.config.ts:9` usa `jsdom`), Histoire 1.0.0-beta.2, `@playwright/test`, `@axe-core/playwright`, Stryker con `src/components/**`, umbrales 80 % / 60 %, y la matriz de capturas `buildMatrix()` (8 combinaciones: claro/oscuro x comodo/compacto x movimiento normal/reducido), `check:changed`, `theme-check-vue` y el script `perf`.

Dependencias internas: US-039, US-040 y US-041 no dependen entre si. US-042 (leyenda) no depende de las demas, pero su verificacion de flujo compone NebulaLineChart (US-039), por eso va despues. Las utilidades compartidas de escala y paleta se crean en el Increment 1 y las consumen los Increments 2 y 3.

## Comportamiento esperado

- **US-039 — Gráficas de líneas y de barras** (FEAT-007): NebulaLineChart, NebulaStackedBarChart, NebulaHorizontalBarChart y NebulaComboChart, para presentar series y comparaciones como gráficas de líneas y de barras.
- **US-040 — Gráficas de medidor, embudo, cascada y bala** (FEAT-007): NebulaGaugeChart, NebulaFunnelChart, NebulaWaterfallChart y NebulaBulletChart, para presentar metas, etapas y variaciones como gráficas.
- **US-041 — Gráficas de calor, jerarquía, radar y dispersión** (FEAT-007): NebulaHeatmapChart, NebulaTreemapChart, NebulaRadarChart, NebulaScatterChart y NebulaCalendarHeatmap, para presentar distribuciones, jerarquías y comparaciones multivariables como gráficas.
- **US-042 — Leyenda interactiva de gráficas** (FEAT-007): NebulaChartLegend, una leyenda interactiva reutilizable, para decidir qué series de una gráfica se muestran.

## Criterios de aceptacion

- [ ] AC-039.1 (US-039): NebulaLineChart muestra líneas de varias series y varios ejes, con cursor y tooltip.
- [ ] AC-039.2 (US-039): NebulaStackedBarChart muestra barras apiladas, en valores absolutos o al 100 %.
- [ ] AC-039.3 (US-039): NebulaHorizontalBarChart muestra barras horizontales para rankings.
- [ ] AC-039.4 (US-039): NebulaComboChart muestra barras más una línea con eje secundario.
- [ ] AC-039.5 (US-039): Cada gráfica de esta historia acepta más de cinco colores y más puntos, cada uno con su propio color.
- [ ] AC-039.6 (US-039): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-040.1 (US-040): NebulaGaugeChart muestra un medidor con umbrales y valor objetivo.
- [ ] AC-040.2 (US-040): NebulaFunnelChart muestra un embudo de conversión por etapas.
- [ ] AC-040.3 (US-040): NebulaWaterfallChart muestra una cascada de aumentos y disminuciones, típica en finanzas.
- [ ] AC-040.4 (US-040): NebulaBulletChart muestra un indicador compacto contra una meta y rangos.
- [ ] AC-040.5 (US-040): Cada gráfica de esta historia acepta más de cinco colores y más puntos, cada uno con su propio color.
- [ ] AC-040.6 (US-040): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-041.1 (US-041): NebulaHeatmapChart muestra un mapa de calor sobre dos categorías.
- [ ] AC-041.2 (US-041): NebulaTreemapChart muestra rectángulos proporcionales jerárquicos.
- [ ] AC-041.3 (US-041): NebulaRadarChart muestra una comparación multivariable en polígono.
- [ ] AC-041.4 (US-041): NebulaScatterChart muestra una dispersión con tamaño y color por punto.
- [ ] AC-041.5 (US-041): NebulaCalendarHeatmap muestra la actividad diaria en una cuadrícula anual.
- [ ] AC-041.6 (US-041): Cada gráfica de esta historia acepta más de cinco colores y más puntos, cada uno con su propio color.
- [ ] AC-041.7 (US-041): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-042.1 (US-042): NebulaChartLegend activa y desactiva series con teclado y con ratón.
- [ ] AC-042.2 (US-042): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

## Criterio de pruebas del hito

- [ ] Ningun componente sin probar: pruebas en `packages/ui/tests/<Componente>.test.ts` con happy-dom y `@vue/test-utils`, que cubren todo el componente incluida la presentacion; 80 % de cobertura y 60 % de mutacion sobre el codigo nuevo.
- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

- Renombrar o refactorizar AreaChart, BarChart, DonutChart y Sparkline: el renombrado al prefijo Nebula es de HITO-019 (decision del usuario en `biblia/notas.md:6`) y su refactor de guardas (TD-16) tambien.
- Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001).
- Graficas de mapa geografico, sankey o series temporales en streaming: la biblia no las pide.
- Cualquier US de otro hito.

## Dependencias (por US, segun la biblia)

- US-039: US-066 y los requisitos comunes de US-051 a US-057 (`requerimientos.md:943`).
- US-040: US-066 y los requisitos comunes de US-051 a US-057.
- US-041: US-066 y los requisitos comunes de US-051 a US-057.
- US-042: US-066 y los requisitos comunes de US-051 a US-057.
