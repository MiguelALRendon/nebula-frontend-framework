# Design — HITO-014 Gráficas

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-007. Fuente visual: `DESIGN.md` (no se modifica).

## Contexto

Catorce componentes nuevos, todos con prefijo Nebula desde el inicio y en `packages/ui/src/components/Nebula<Nombre>.vue` (decision comun 6). Las graficas existentes (`packages/ui/src/charts/AreaChart.vue`, `BarChart.vue`, `DonutChart.vue`, `Sparkline.vue`; exports en `packages/ui/src/index.ts`, `grep -n "charts/" packages/ui/src/index.ts`) se quedan con su nombre actual y HITO-019 las renombra.

## Verificado en el repo (corrige premisas falsas del borrador)

- `BarChart.vue` NO es SVG: usa divs con flex y `border-radius` (`packages/ui/src/charts/BarChart.vue:20-26`, 0 ocurrencias de `<svg`). AreaChart, DonutChart y Sparkline si usan un `<svg>`. Por eso el motor no se justifica con «coherente con las cuatro existentes».
- No existe ningun `NebulaBarChart` en este hito: los componentes de barras son NebulaStackedBarChart, NebulaHorizontalBarChart y NebulaComboChart (`requerimientos.md:939-942`). El nombre NebulaBarChart lo asigna HITO-019 al renombrar BarChart (US-048, `requerimientos.md:1136`). La colision que afirmaba el borrador no existe.
- ADR 0014 fija el presupuesto por punto de entrada (JS <= 60 kB y CSS <= 10 kB gzip, `docs/adr/0014-rendimiento-y-dependencias-externas.md:26`) y la politica de bibliotecas pesadas; NO dice «SVG propio». La eleccion de SVG propio es decision de este plan, respaldada por el presupuesto.
- `tests/features` y `tests/steps` estan vacios; `cucumber.js:1` toma `tests/features/**/*.feature` y `tests/steps/**/*.ts`.
- `packages/ui/tests/` solo tiene `components.test.ts` y `stores.test.ts`.
- Los iconos Lucide disponibles hoy se registran con las claves `up`, `arrowdown`, `eye`, `check`, `success`, `info`, `warning`, `error` (`packages/ui/src/icons/index.ts:16-19`); HITO-002 migra a `@lucide/vue` (decision del usuario, `notas.md:8`).

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Motor de dibujo | SVG propio dentro de cada SFC, con escalas calculadas por utilidades puras | Biblioteca externa tipo ECharts (descartada: peso contra el presupuesto de 60 kB JS por punto de entrada, ADR 0014:26, y no personalizable por variables CSS); canvas (descartado: no accesible ni estilable con tokens) | ADR 0014 (presupuesto); sin ADR nuevo porque no se agrega dependencia |
| Ubicacion | `packages/ui/src/components/Nebula<Nombre>.vue`; utilidades en `packages/ui/src/utils/` | Dejarlas en `src/charts/` (descartado: decision comun 6 fija `components/` y `charts/` queda con las cuatro que HITO-019 renombra) | — |
| Relacion con graficas existentes | Coexistir sin componer ni extender | Extender BarChart (descartado: es HTML/CSS, API de `data` plano, y HITO-019 lo renombra); reescribir las existentes (descartado: fuera de alcance, TD-16 lo asigna a HITO-019) | — |
| Utilidades compartidas | `chartScale.ts` (escalas con guardas), `chartPalette.ts` (color por serie y por punto), `chartTypes.ts` (tipos) | Duplicar calculos en cada componente (descartado: TD-16 documenta la falta de guardas con arreglos vacios y division entre cero en las graficas actuales) | — |
| Tooltip | Elemento propio dentro del contenedor de la grafica, posicionado con el cursor o el foco | Reusar `v-tooltip`/TooltipHost (descartado: siguen puntero y no un punto de datos enfocado por teclado); HITO-013 integra el servicio de capas, este hito no usa z-index global | — |
| Leyenda y series ocultas | NebulaChartLegend es un componente aparte con `v-model`; las graficas de series (Line, StackedBar, Combo, Radar) aceptan `hiddenIds` | Que cada grafica traiga su propia leyenda (descartado: US-042 pide una leyenda reutilizable) | — |
| Colores | Cada serie y cada punto acepta `color` (cualquier valor CSS que el consumidor provea); sin color se cicla una lista de referencias a variables de `@nebulafrw/tokens` ya existentes | Crear tokens `--chart-1..n` (descartado por defecto: la biblia dice que la libreria no anade colores, `entendimiento.md:97`; ver pregunta 2) | — |

## Estructura de archivos

| Archivo | Contenido |
|---|---|
| `packages/ui/src/utils/chartTypes.ts` | `ChartSeries`, `ChartPoint`, `ChartThreshold`, `ChartNode` |
| `packages/ui/src/utils/chartScale.ts` | `linearScale`, `niceTicks`, `stackSeries` con guardas |
| `packages/ui/src/utils/treemapLayout.ts` | `squarify` con guardas |
| `packages/ui/src/utils/chartPalette.ts` | `seriesColor(index, override?)`, `rampColor(t)` |
| `packages/ui/src/components/Nebula<Nombre>.vue` | los 14 componentes |
| `packages/ui/src/components/Nebula<Nombre>.story.vue` | historia de Histoire (HITO-003, «Contratos que exporta este hito») |
| `packages/ui/tests/Nebula<Nombre>.test.ts` | pruebas del componente |
| `tests/features/hito-014-us-039.feature` (y us-040, us-041, us-042) | escenarios Gherkin |
| `tests/steps/hito-014-us-0NN.steps.ts` | pasos |
| `packages/ui/e2e/Nebula<Nombre>.visual.spec.ts`, `.a11y.spec.ts`, `.browsers.spec.ts` (y `NebulaLineChart.perf.spec.ts`) | capturas (matriz de 8), accesibilidad, navegadores y fluidez sobre `__sandbox.html` (HITO-003) |
| `packages/ui/perf-entries.json` | una entrada por componente |
| `docs/catalog/registro-validacion/Nebula<Nombre>.md` | resultado del checklist por componente |

## API propuesta por componente (todo nombre de prop es supuesto — verificar)

La biblia no fija nombres de props. Esta es la propuesta; se confirma con el usuario (preguntas abiertas).

| Componente | Props principales | Eventos / v-model | Slots |
|---|---|---|---|
| NebulaLineChart | `categories: string[]`, `series: {id,label,values:number[],color?,axis?:'primary'\|'secondary',pointColors?:string[]}[]`, `hiddenIds?`, `ariaLabel` | `@cursor(index)` | `tooltip({index,items})` |
| NebulaStackedBarChart | `categories`, `series` (igual), `mode: 'absolute'\|'percent'`, `hiddenIds?` | `@select({seriesId,index})` | `tooltip` |
| NebulaHorizontalBarChart | `items: {id,label,value,color?}[]`, `sort?: 'none'\|'asc'\|'desc'` | `@select(id)` | `tooltip` |
| NebulaComboChart | `categories`, `bars: series[]`, `line: series` (eje secundario), `hiddenIds?` | `@cursor(index)` | `tooltip` |
| NebulaGaugeChart | `value`, `min`, `max`, `target?`, `thresholds: {upTo:number,color?,label,status?:string}[]` | — | `center({value})` |
| NebulaFunnelChart | `stages: {id,label,value,color?}[]` | `@select(id)` | `tooltip` |
| NebulaWaterfallChart | `steps: {id,label,value,kind?:'delta'\|'total',color?}[]` | `@select(id)` | `tooltip` |
| NebulaBulletChart | `value`, `target`, `ranges: {upTo:number,color?,label}[]`, `label` | — | — |
| NebulaHeatmapChart | `rows: string[]`, `cols: string[]`, `values: (number\|null)[][]`, `cellColors?: (string\|null)[][]` | `@select({row,col})` | `tooltip` |
| NebulaTreemapChart | `nodes: {id,label,value,children?,color?}[]` | `@select(id)` | `tooltip` |
| NebulaRadarChart | `axes: string[]`, `series`, `max?`, `hiddenIds?` | `@select({seriesId,axis})` | `tooltip` |
| NebulaScatterChart | `points: {id,x,y,size?,color?,label?}[]` | `@select(id)` | `tooltip` |
| NebulaCalendarHeatmap | `year: number`, `days: {date:'YYYY-MM-DD',value:number,color?}[]` | `@select(date)` | `tooltip` |
| NebulaChartLegend | `items: {id,label,color?}[]`, `v-model: string[]` (ids activos), `orientation?`, `minActive?` | `update:modelValue` | `item({item,active})` |

Reglas comunes (supuesto — verificar): entrada vacia muestra un estado vacio con texto traducible y no lanza error; `NaN`, `Infinity` y negativos fuera de dominio se descartan con guardas (TD-16); las graficas sin interaccion (Gauge, Bullet) usan `role="img"` con `aria-label`; las interactivas usan `role="group"` con marcas `role="button"` y una sola parada de tabulacion (nunca `role="img"` sobre contenido enfocable); todas llevan una tabla de datos visualmente oculta, fuera del `role="img"`, como alternativa para lector de pantalla. Las que formatean cifras o fechas aceptan `region?: string` (AC-070.3). `series[]` admite `pointColors?` en Line, StackedBar, Combo y Radar.

## Tabla de requisitos comunes (componente x requisito)

Columnas: US-051 densidad y 24 px (AC-051.1, 051.2; `requerimientos.md:1198-1215`); US-052 textos; US-053 cifras tabulares y estados; US-054 catalogo; US-055 a11y; US-057 presupuesto; US-060 iconos; US-070 formato regional. Los 24 px salen de la biblia US-051 AC-051.2 y `biblia/notas.md:6`; el ADR 0004 solo se cita para el mecanismo `--density` y esta superado en 44 px: lo reemplaza el ADR 0019 de HITO-001. Los cuatro tonos salen de la biblia y `notas.md`; el ADR 0006 esta superado por el ADR 0019.

| Componente | US-051 | US-052 | US-053 cifras | US-053 estados | US-054 | US-055 | US-057 | US-060 | US-070 |
|---|---|---|---|---|---|---|---|---|---|
| NebulaLineChart | aplica (margenes y altura por tokens derivados de `data-density`; puntos enfocables >= `--tap`) | aplica (etiqueta, estado vacio) | aplica (ejes y tooltip) | no aplica: series no son estados de negocio | aplica | aplica | aplica | no aplica: no muestra iconos | aplica (numeros) |
| NebulaStackedBarChart | aplica | aplica | aplica (incluye % en modo percent) | no aplica: ídem | aplica | aplica | aplica | no aplica | aplica |
| NebulaHorizontalBarChart | aplica (filas >= 24 px) | aplica | aplica | no aplica | aplica | aplica | aplica | no aplica | aplica |
| NebulaComboChart | aplica | aplica | aplica (dos ejes) | no aplica | aplica | aplica | aplica | no aplica | aplica |
| NebulaGaugeChart | aplica | aplica | aplica (valor, meta) | aplica solo si el umbral usa un sub-estado: tono + icono + texto; con color libre del consumidor no aplica (supuesto — verificar, pregunta 4) | aplica | aplica | aplica | aplica (icono de estado del umbral) | aplica |
| NebulaFunnelChart | aplica | aplica | aplica (valores y % de conversion) | no aplica | aplica | aplica | aplica | no aplica | aplica |
| NebulaWaterfallChart | aplica | aplica | aplica | aplica: aumento = tono exito, disminucion = tono error, ambos con icono `up`/`arrowdown` y signo en texto | aplica | aplica | aplica | aplica | aplica |
| NebulaBulletChart | aplica | aplica | aplica | no aplica: rangos son colores del consumidor | aplica | aplica | aplica | no aplica | aplica |
| NebulaHeatmapChart | aplica (celdas >= 24 px, o scroll) | aplica | aplica | no aplica | aplica | aplica | aplica | no aplica | aplica |
| NebulaTreemapChart | aplica | aplica | aplica | no aplica | aplica | aplica | aplica | no aplica | aplica |
| NebulaRadarChart | aplica | aplica | aplica | no aplica | aplica | aplica | aplica | no aplica | aplica |
| NebulaScatterChart | aplica (puntos con zona activa >= 24 px) | aplica | aplica | no aplica | aplica | aplica | aplica | no aplica | aplica |
| NebulaCalendarHeatmap | aplica (dias en compacto: ver pregunta 6) | aplica (meses, dias) | aplica | no aplica | aplica | aplica | aplica | no aplica | aplica (fechas, primer dia de semana) |
| NebulaChartLegend | aplica (cada item >= 24 px) | aplica (etiqueta del grupo) | no aplica: sin cifras | no aplica: activo/inactivo no es estado de negocio | aplica | aplica | aplica | aplica (icono de ojo `eye` para estado inactivo, ademas del texto tachado) | no aplica: sin numeros ni fechas |

## Preguntas abiertas para el usuario

1. Nombres y forma de las props de la tabla «API propuesta» (por ejemplo `series[]` con `values` frente a `data`; `hiddenIds`). La biblia solo dice «aceptan mas de cinco colores y mas puntos» (`entendimiento.md:111`).
2. Paleta por defecto de series: ¿se cicla una lista de variables existentes (`--p-500`, `--s-600`, `--info-em`, `--warning-em`, `--p-300`, `--s-800`, ...) o se crean tokens `--chart-1..8` en `packages/tokens/css/tokens.css`? El plan asume la primera opcion porque la biblia dice que la libreria no anade colores (`entendimiento.md:97`). Tambien: el tamano de texto de ejes (TD-15 menciona `--fs-chart-*`).
3. ¿Las graficas de series (Line, StackedBar, Combo, Radar) deben aceptar `hiddenIds` para componerse con NebulaChartLegend, o la composicion la hace el consumidor filtrando `series`?
4. Umbrales de NebulaGaugeChart y NebulaBulletChart: ¿color libre del consumidor, o sub-estado de HITO-001 (tono + icono + texto, US-053)?
5. Alternativa tabular accesible: ¿tabla oculta para lector de pantalla en cada grafica (propuesta) o descripcion resumida?
6. NebulaCalendarHeatmap en modo compacto: ¿mantener celdas de 24 px con scroll horizontal o permitir celdas menores bajo la excepcion de espaciado de WCAG 2.2 2.5.8 (AC-051.2)?
7. Directorio y refactor de las cuatro graficas existentes con las utilidades nuevas (TD-16): el plan lo asigna a HITO-019. ¿Se confirma?
8. NebulaCalendarHeatmap: primer dia de la semana por region (supuesto — verificar: `firstDayOfWeek` de HITO-002, domingo en US y CA, lunes en MX; recomendacion: usarlo).
9. supuesto — verificar: rectangulos muy pequenos del treemap, segmentos apilados diminutos y puntos solapados no alcanzan 24 px sin falsear la proporcion, y AC-051.2 solo cita la excepcion por espaciado. Recomendacion: mantener la proporcion, medir 24 px en las marcas que quepan o cumplan espaciado y dar la misma seleccion por teclado y desde un listado alternativo.

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebulafrw/tokens` (CLAUDE.md, Stack); DESIGN.md es la fuente de verdad visual y no se modifica. Los colores que el consumidor pasa por prop llegan como valor de `style`/atributo en tiempo de ejecucion; no son valores quemados en el SFC.
- Sin comentarios en el codigo (`.claude/rules/comentarios.md`).
- Animaciones respetan `prefers-reduced-motion` (AC-055.3; `packages/tokens/css/tokens.css:237`).
- Pruebas: happy-dom no calcula layout; las mediciones de 24 px y de contraste se hacen en Playwright sobre Histoire, no en Vitest.

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
