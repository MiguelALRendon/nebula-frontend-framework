# Tareas — HITO-002 Requisitos visuales y regionales comunes

> **HITO INCOMPLETO: falta el QA final (Increment 6).** Decision del usuario del 2026-12-05: el subagente `bossdream-qa-planner` fue cortado por las salvaguardas de la API; no hay veredicto de QA Manager. Cada increment se reforzo con auditoria SOLID, smoker (Playwright) y auditoria visual. El hito se commitea sin ese gate.

> Derivadas de plan.md. Una linea por paso, con su AC.

## Increment 1 — US-051
- [x] 1.0 cargadores: tsx, `.vue` para cucumber (`tests/support/vue-sfc.cjs`) e ignorer de macros Vue para Stryker (todos los AC)
- [x] 1.1 tokens.css: `--h-row` y bloque `[data-density='compact']` (AC-051.1)
- [x] 1.2 tokens.css:45 `--tap` a 24 px (AC-051.2, AC-051.4)
- [x] 1.3 stores/density.ts (AC-051.1)
- [x] 1.4 NebulaProvider prop `density` y parametro de URL en la demo (AC-051.1)
- [x] 1.5 plugin.ts e index.ts exportan densidad (AC-051.1)
- [x] 1.6 auditoria de objetivos tactiles >= 24 px y boton de chip de NObjectPicker (AC-051.2)
- [x] 1.7 navegadores: Chromium aqui, matriz completa en HITO-003 (AC-051.3)
- [x] 1.8 prueba negativa de 44 px (AC-051.4)
- [x] 1.9 Gherkin y pruebas density/NebulaProvider (AC-051.1, 051.2, 051.4)
- [x] 1.10 pipeline (AC-051.1 a 051.4)
- [x] 1.11 verificacion Playwright en la demo (AC-051.1, 051.2)
- [x] 1.12 doc-check design-tokens.md (AC-051.1)

## Increment 2 — US-052
- [x] 2.1 utils/i18n.ts (AC-052.1)
- [x] 2.2 diccionarios es.ts y en.ts (AC-052.1)
- [x] 2.3 NebulaProvider prop `locale` (AC-052.1)
- [x] 2.4 exports de i18n en index.ts (AC-052.1, AC-052.2)
- [x] 2.5 migrar textos de NDatePicker y NObjectPicker (AC-052.1)
- [x] 2.6 prueba de que el dominio lo aporta el generador (AC-052.2)
- [x] 2.7 Gherkin y pruebas i18n/Provider/pilotos (AC-052.1, 052.2)
- [x] 2.8 pipeline (AC-052.1, 052.2)
- [x] 2.9 verificacion Playwright es/en (AC-052.1)
- [x] 2.10 doc-check claves de texto (AC-052.1)

## Increment 3 — US-053
- [x] 3.0 precondicion catalogo de sub-estados (AC-053.2)
- [x] 3.1 base.css `.n-num` (AC-053.1)
- [x] 3.2 utils/status.ts `resolveStatus` (AC-053.2)
- [x] 3.3 icono por sub-estado segun catalogo y textos es/en (AC-053.3)
- [x] 3.4 exports sin colores nuevos (AC-053.3)
- [x] 3.5 pruebas status y num-class (AC-053.1, 053.2, 053.3)
- [x] 3.6 contraste de los cuatro tonos (AC-053.3)
- [x] 3.7 Gherkin US-053 (AC-053.2)
- [x] 3.8 pipeline (AC-053.1 a 053.3)
- [x] 3.9 verificacion Playwright (AC-053.1, 053.3)
- [x] 3.10 doc-check (AC-053.1, 053.2)

## Increment 4 — US-060
- [x] 4.1 redactar docs/adr/0020 (AC-060.1, 060.2)
- [x] 4.2 npm: `@lucide/vue` 1.86.0 y package-lock (AC-060.1)
- [x] 4.3 icons/index.ts importa de `@lucide/vue` (AC-060.1)
- [x] 4.4 vite.config.ts externals (AC-060.1)
- [x] 4.5 NIcon.vue y grep residual (AC-060.1)
- [x] 4.6 pruebas icons.test.ts (AC-060.2, 060.3)
- [x] 4.7 Gherkin US-060 (AC-060.2, 060.3)
- [x] 4.8 cobertura y mutacion incluyen src/icons y plugin.ts, con plugin.test.ts (AC-060.1)
- [x] 4.9 pipeline y build:lib (AC-060.1 a 060.3)
- [x] 4.10 verificacion Playwright (AC-060.1, 060.3)
- [x] 4.11 doc-check ARCHITECTURE, DEMO-NOTES e indice de ADR (AC-060.1)

## Increment 5 — US-070
- [x] 5.1 utils/region.ts y tres formatos (AC-070.1, 070.2)
- [x] 5.2 formatDate, formatNumber, formatMoney (AC-070.1)
- [x] 5.3 loadRegions y archivo de configuracion (AC-070.3)
- [x] 5.4 NebulaProvider prop `region` (AC-070.2, 070.3)
- [x] 5.5 exports de region (AC-070.1)
- [x] 5.6 NDatePicker: formato regional, primer dia de semana y prop `region` (AC-070.1, 070.3)
- [x] 5.7 demo: format.ts y CalendarView (AC-070.1)
- [x] 5.8 Gherkin y pruebas region (AC-070.1, 070.2, 070.3)
- [x] 5.9 pipeline y build de la demo (AC-070.1 a 070.3)
- [x] 5.10 verificacion Playwright (AC-070.1, 070.2, 070.3)
- [x] 5.11 doc-check (AC-070.3)

## Increment 6 — QA
- [ ] 6.1 bossdream-core:qa-increment y qa-run (todos los AC)
- [ ] 6.2 flow-test-gen del flujo Provider -> NDatePicker (AC-051.1, 052.1, 070.2)
- [ ] 6.3 pruebas simultaneas con serializados justificados (todos los AC)
- [ ] 6.4 tabla paralelo / serial / motivo con tiempos (todos los AC)
- [ ] 6.5 registro de validacion de NDatePicker y NObjectPicker (AC-051.2, 052.1, 070.1)
- [ ] 6.6 cierre, commit sin push con `plans/` y `bossdream_projects/`, y `.claude/.active-plan` a HITO-003 (todos los AC)
