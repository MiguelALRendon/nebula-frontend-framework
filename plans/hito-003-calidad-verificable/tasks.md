# Tareas — HITO-003 Calidad verificable

> **HITO INCOMPLETO: falta el QA final (ultimo increment).** Decision del usuario del 2026-12-05: el subagente `bossdream-qa-planner` fue cortado por las salvaguardas de la API. Cada increment se refuerza con auditoria SOLID, smoker y auditoria visual.

> Derivadas de plan.md. Una linea por paso.

## Increment 1 — US-056 Umbrales de cobertura y mutacion
- [x] 1.1 happy-dom, setupFiles, fileParallelism, include/exclude y json-summary en packages/ui/vitest.config.ts; coverage y .stryker-tmp fuera de theme-check (AC-056.1)
- [x] 1.2 Quitar jsdom de packages/ui/package.json y regenerar package-lock.json (AC-056.1)
- [x] 1.3 Verificar que ninguna exencion de bossdream.json cubre .vue (AC-056.1)
- [x] 1.4 Ampliar `mutate` (excluyendo historias, conservando icons, plugin.ts, plugins e ignorer de macros) y fijar `concurrency` en stryker-config.json, `break` en 0 (AC-056.1, AC-056.2)
- [x] 1.5 utils/quality/thresholds.ts y scripts/check-changed-thresholds.mjs: cobertura 80 % solo en archivos cambiados (AC-056.1, AC-056.2)
- [x] 1.6 Mutacion 60 % por archivo cambiado desde el reporte JSON de Stryker (AC-056.1, AC-056.2)
- [x] 1.7 scripts/baseline-report.mjs y docs/catalog/baseline-calidad.md (AC-056.2, AC-056.3)
- [x] 1.8 Gherkin tests/features/hito003-us056.feature y steps (AC-056.1, AC-056.2, AC-056.3)
- [x] 1.9 Pruebas unitarias de la logica de umbral (AC-056.1, AC-056.2)
- [x] 1.10 packages/ui/tests/NButton.test.ts en happy-dom (AC-056.1)
- [x] 1.11 doc-check quality-pipeline.md y ARCHITECTURE.md (AC-056.1)
- [x] 1.12 Paso check:changed en quality-gate.yml (AC-056.1)
- [x] 1.13 Compuerta de estilos en .vue: scripts/check-vue-styles.mjs y etapa theme-check-vue (AC-056.1)

## Increment 2 — US-054 Catalogo y regresion visual
- [x] 2.1 Verificar precondiciones HITO-001 / US-066 y data-density de HITO-002 (AC-054.1, AC-054.3)
- [x] 2.2 Instalar histoire y @histoire/plugin-vue 1.0.0-beta.2, engines Node y Vue, scripts story:* (AC-054.1)
- [x] 2.3 histoire.config.ts y histoire.setup.ts con tokens (AC-054.1)
- [x] 2.4 NButton.story.vue con seis estados e ids fijos; excluir historias del build (AC-054.1)
- [x] 2.5 @playwright/test y playwright.config.ts con workers, tres proyectos y rutas de capturas (AC-054.2)
- [x] 2.6 utils/quality/matrix.ts y e2e/matrix.ts con las 8 combinaciones (AC-054.3)
- [x] 2.7 e2e/NButton.visual.spec.ts (AC-054.2, AC-054.3)
- [ ] 2.8 .github/workflows/visual-baseline.yml (AC-054.2)
- [x] 2.9 Probar en local la compuerta de cambios visuales (AC-054.2)
- [x] 2.10 Gherkin tests/features/hito003-us054.feature y steps (AC-054.1, AC-054.2, AC-054.3)
- [x] 2.11 Pruebas unitarias de la matriz y regla historia-con-spec (AC-054.3)
- [x] 2.12 doc-check catalogo-visual.md y registro-validacion/NButton.md (AC-054.1)
- [ ] 2.13 Matriz de navegadores sobre el piloto, test:browsers (AC-051.3 diferido por HITO-002)

## Increment 3 — US-055 Auditoria de accesibilidad
- [x] 3.1 Instalar @axe-core/playwright (AC-055.1)
- [x] 3.2 e2e/a11y.ts auditStory y fixture sin etiqueta (AC-055.1)
- [x] 3.3 utils/quality/contrast.ts, measureContrast y pruebas 4.5:1 y 3:1 (AC-055.2)
- [x] 3.4 Pruebas de foco, teclado, etiqueta accesible y movimiento reducido (AC-055.3)
- [x] 3.5 politica-legibilidad.md y fixture con blur (AC-055.4)
- [x] 3.6 Guion de revision manual con lector de pantalla y linea de firma (AC-055.1)
- [x] 3.7 Columna de auditoria WCAG en baseline-calidad.md (AC-055.5)
- [x] 3.8 Gherkin tests/features/hito003-us055.feature y steps (AC-055.1 a AC-055.5)
- [x] 3.9 Pruebas unitarias de la razon de contraste (AC-055.2)
- [x] 3.10 doc-check quality-pipeline.md y script test:a11y (AC-055.1)

## Increment 4 — US-057 Presupuesto de rendimiento
- [x] 4.1 perf-entries.json, scripts/measure-entry-weight.mjs y script perf (AC-057.1)
- [x] 4.2 perf-budget.json y utils/quality/budget.ts (AC-057.2, AC-057.3)
- [x] 4.3 perf-heavy.json y prueba de no arrastre con fixture (AC-057.4)
- [x] 4.4 e2e/NButton.perf.spec.ts de 60 fps y script test:fps (US-057)
- [x] 4.5 vite.perf.config.ts separada, sin tocar vite.config.ts (AC-057.1)
- [x] 4.6 Gherkin tests/features/hito003-us057.feature y steps (AC-057.1 a AC-057.4)
- [x] 4.7 Pruebas unitarias de presupuesto y deteccion de pesadas (AC-057.2 a AC-057.4)
- [x] 4.8 doc-check quality-pipeline.md (AC-057.1)

## Increment 5 — QA Increment
- [ ] 5.1 bossdream-core:qa-increment y bossdream-core:qa-run en modo costoso (AC-054.1 a AC-057.4)
- [ ] 5.2 Pruebas simultaneas dentro de cada ejecutor (directiva del usuario)
- [ ] 5.3 Tabla paralelo / serial / motivo con tiempos en el Reporte de Desarrollo
- [ ] 5.4 bossdream-core:flow-test-gen para los flujos de aprobacion visual y de presupuesto
