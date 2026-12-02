# Spec — HITO-014 Gráficas

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Gráficas de líneas, barras, medidor, embudo, cascada, bala, calor, jerarquía, radar y dispersión, y la leyenda interactiva reutilizable.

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

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-039: US-066 y los requisitos comunes de US-051 a US-057.
- US-040: US-066 y los requisitos comunes de US-051 a US-057.
- US-041: US-066 y los requisitos comunes de US-051 a US-057.
- US-042: US-066 y los requisitos comunes de US-051 a US-057.
