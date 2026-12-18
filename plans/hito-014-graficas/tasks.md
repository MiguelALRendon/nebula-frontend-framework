# Tareas — HITO-014 Gráficas

> Derivadas de plan.md: una linea por paso, con su AC.

## Increment 1 — US-039 Gráficas de líneas y de barras
- [x] 1.1 Verificar precondiciones HITO-001, 002 y 003 (AC-039.6)
- [x] 1.2 Crear chartTypes.ts y chartScale.ts con guardas y sus pruebas (AC-039.1, AC-039.2)
- [x] 1.3 Crear chartPalette.ts y sus pruebas (AC-039.5)
- [x] 1.4 Crear NebulaLineChart.vue con series y ejes (AC-039.1)
- [x] 1.5 Cursor y tooltip en NebulaLineChart (AC-039.1)
- [x] 1.6 Crear NebulaStackedBarChart.vue, absoluto y 100 % (AC-039.2)
- [x] 1.7 Crear NebulaHorizontalBarChart.vue (AC-039.3)
- [x] 1.8 Crear NebulaComboChart.vue con eje secundario (AC-039.4)
- [x] 1.9 Color por serie y por punto en los cuatro componentes (AC-039.5)
- [x] 1.10 US-051 densidad, 24 px y navegadores (AC-051.3), medidos en Playwright (AC-039.6)
- [x] 1.11 US-052 textos con useI18n (AC-039.6)
- [x] 1.12 US-053 cifras tabulares (AC-039.6)
- [x] 1.13 US-070 formato regional (AC-039.6)
- [x] 1.14 US-055 accesibilidad: axe, contraste, teclado, lector de pantalla (AC-039.6)
- [x] 1.15 US-054 historias y matriz de capturas (AC-039.6)
- [x] 1.16 US-057 presupuesto con perf y fluidez del cursor (AC-039.6)
- [x] 1.17 Exportar los cuatro componentes desde index.ts (AC-039.1 a AC-039.4)
- [x] 1.18 Validar contra el checklist US-066 y registrar (AC-039.6)
- [x] 1.19 Gherkin hito-014-us-039 con gherkin-gen (AC-039.1 a AC-039.5)
- [ ] 1.20 Pruebas unitarias, cobertura 80 % y mutacion 60 % (AC-039.1 a AC-039.6) — unitarias hechas; mutacion pendiente de CI
- [ ] 1.21 doc-check con docs-rewrite (AC-039.6) — docs actualizados; docs-rewrite --check no ejecutado

## Increment 2 — US-040 Gráficas de medidor, embudo, cascada y bala
- [x] 2.1 Crear NebulaGaugeChart.vue (AC-040.1)
- [x] 2.2 Crear NebulaFunnelChart.vue (AC-040.2)
- [x] 2.3 Crear NebulaWaterfallChart.vue (AC-040.3)
- [x] 2.4 Crear NebulaBulletChart.vue (AC-040.4)
- [x] 2.5 Color por serie y por punto en los cuatro componentes (AC-040.5)
- [x] 2.6 US-051 densidad y 24 px (AC-040.6)
- [x] 2.7 US-053 estados de los umbrales del medidor (AC-040.1, AC-040.6)
- [x] 2.8 US-053 cifras tabulares (AC-040.6)
- [x] 2.9 US-060 iconos de cascada y medidor (AC-040.6)
- [x] 2.10 US-052 textos y US-070 formato regional (AC-040.6)
- [x] 2.11 US-055 accesibilidad (AC-040.6)
- [x] 2.12 US-054 historias y matriz de capturas (AC-040.6)
- [x] 2.13 US-057 presupuesto de peso (AC-040.6)
- [x] 2.14 Exportar los cuatro componentes desde index.ts (AC-040.1 a AC-040.4)
- [x] 2.15 Validar contra el checklist US-066 y registrar (AC-040.6)
- [x] 2.16 Gherkin hito-014-us-040 con gherkin-gen (AC-040.1 a AC-040.5)
- [ ] 2.17 Pruebas unitarias, cobertura 80 % y mutacion 60 % (AC-040.1 a AC-040.6) — unitarias hechas; mutacion pendiente de CI
- [ ] 2.18 doc-check con docs-rewrite (AC-040.6) — docs actualizados; docs-rewrite --check no ejecutado

## Increment 3 — US-041 Gráficas de calor, jerarquía, radar y dispersión
- [x] 3.1 Crear NebulaHeatmapChart.vue (AC-041.1)
- [x] 3.2 Crear treemapLayout.ts (squarify) y sus pruebas (AC-041.2)
- [x] 3.3 Crear NebulaTreemapChart.vue (AC-041.2)
- [x] 3.4 Crear NebulaRadarChart.vue (AC-041.3)
- [x] 3.5 Crear NebulaScatterChart.vue (AC-041.4)
- [x] 3.6 Crear NebulaCalendarHeatmap.vue (AC-041.5)
- [x] 3.7 Color por serie y por punto en los cinco componentes (AC-041.6)
- [x] 3.8 US-051 densidad y 24 px (AC-041.7)
- [x] 3.9 US-053 cifras tabulares (AC-041.7)
- [x] 3.10 US-052 textos y US-070 formato regional (AC-041.7)
- [x] 3.11 US-055 accesibilidad (AC-041.7)
- [x] 3.12 US-054 historias y matriz de capturas (AC-041.7)
- [x] 3.13 US-057 presupuesto de peso (AC-041.7)
- [x] 3.14 Exportar los cinco componentes desde index.ts (AC-041.1 a AC-041.5)
- [x] 3.15 Validar contra el checklist US-066 y registrar (AC-041.7)
- [x] 3.16 Gherkin hito-014-us-041 con gherkin-gen (AC-041.1 a AC-041.6)
- [ ] 3.17 Pruebas unitarias, cobertura 80 % y mutacion 60 % (AC-041.1 a AC-041.7) — unitarias hechas; mutacion pendiente de CI
- [ ] 3.18 doc-check con docs-rewrite (AC-041.7) — docs actualizados; docs-rewrite --check no ejecutado

## Increment 4 — US-042 Leyenda interactiva de gráficas
- [x] 4.1 Crear NebulaChartLegend.vue con clic, teclado y v-model (AC-042.1)
- [x] 4.2 US-051 densidad y 24 px (AC-042.2)
- [x] 4.3 US-052 textos (AC-042.2)
- [x] 4.4 US-060 icono eye del registro (AC-042.2)
- [x] 4.5 US-055 accesibilidad (AC-042.2)
- [x] 4.6 US-054 historias y matriz de capturas (AC-042.2)
- [x] 4.7 US-057 presupuesto de peso (AC-042.2)
- [x] 4.8 Exportar NebulaChartLegend desde index.ts (AC-042.1)
- [x] 4.9 Validar contra el checklist US-066 y registrar (AC-042.2)
- [x] 4.10 Gherkin hito-014-us-042 con gherkin-gen (AC-042.1)
- [ ] 4.11 Pruebas unitarias y de integracion con NebulaLineChart (AC-042.1, AC-042.2) — unitarias hechas; mutacion pendiente de CI
- [ ] 4.12 doc-check con docs-rewrite (AC-042.2) — docs actualizados; docs-rewrite --check no ejecutado

## Increment 5 — QA Increment
- [ ] 5.1 Ejecutar bossdream-core:qa-increment y bossdream-core:qa-run en modo costoso (todos los AC)
- [ ] 5.2 Pruebas de flujo con bossdream-core:flow-test-gen: leyenda + grafica (AC-042.1)
- [ ] 5.3 Pruebas simultaneas obligatorias, con casos serializados justificados (todos los AC)
- [ ] 5.4 Reporte de Desarrollo con la tabla paralelo / serial / motivo y tiempos (todos los AC)
- [ ] 5.5 Cierre: marcar casillas, commit sin push con plans/ y bossdream_projects/, y apuntar .claude/.active-plan a hito-015-indicadores-y-proceso (todos los AC)
