---
id: ref-quality-pipeline
title: Pipeline de calidad
type: reference
status: current
source: code
last_verified: 2026-12-19
symbols: [pipeline.json, bossdream.json, stryker-config.json, cucumber.js, vitest.config.ts, scripts/check-changed-thresholds.mjs, scripts/mutation-changed.mjs, scripts/check-vue-styles.mjs, scripts/baseline-report.mjs, packages/ui/playwright.config.ts, packages/ui/histoire.config.ts]
related: [adr-0012, adr-0013, adr-0029]
---

# Pipeline de calidad

Definido en `pipeline.json` y ejecutado por `.claude/bossdream-hooks/pipeline.ps1`. Decisión: ADR 0012.

| Etapa | Estado | Comando / mecanismo |
|---|---|---|
| `build` | activa | `npm run typecheck` (`vue-tsc` en librería y demo) |
| `format` | activa | `npx prettier --check packages apps scripts tests` |
| `theme-check` | activa | muro de estilos sobre `packages/tokens/css` (`bossdream.json` → `style`) |
| `theme-check-vue` | activa | `node scripts/check-vue-styles.mjs`: colores, radios y sombras quemados en los `.vue` nuevos o modificados respecto a `--base` (por defecto `HEAD`) |
| `gherkin` | activa | validación de escenarios `.feature` |
| `unit` | activa | `npm test -w @miguelalrendon/ui` (Vitest, happy-dom); la cobertura v8 sobre `packages/ui/src` la mide `test:coverage` |
| `mutation` | CI | `node scripts/mutation-changed.mjs` (`npm run mutation:changed`): mide solo los archivos de `packages/ui/src` nuevos o modificados respecto a `--base` (por defecto `HEAD`, vía `scripts/lib/git-changes.mjs`) y falla si alguno baja del 60 %; sin archivos cambiados sale con 0 sin correr Stryker. `--files=a,b` fija la lista a mano |
| `mutation-full` | CI (aviso) | `npx stryker run stryker-config.json` sobre `stores`, `utils`, `icons`, `plugin.ts`, `components/**/*.vue` y `charts/**/*.vue` (sin `*.story.vue`); `break` en 60; lo corre el job `mutation` de `quality-gate.yml` como aviso: si falla, anota una advertencia y no bloquea. El 60 % que sí bloquea en CI es el de lo cambiado (`check:changed --mutation`) |
| `bdd` | CI | `npx cucumber-js` (`cucumber.js`: `tests/features/**/*.feature`) |
| `e2e` | desactivada | `npx playwright test` sin filtro; no se usa. Las pruebas de navegador corren con los scripts `test:visual`, `test:a11y` y `test:browsers` (workflow `visual-baseline.yml`; webkit en el job `cross-browser` de `quality-gate.yml`); ver [catálogo visual](catalogo-visual.md) |
| `perf` | activa | `npm run perf -w @miguelalrendon/ui`: peso gzip por punto de entrada contra `perf-budget.json` |
| `interaction` (fuera de `pipeline.json`) | CI | `npm run test:interaction -w @miguelalrendon/ui`: chromium con `@tabout`, `@layer`, `@drag`, `@autosize` y `@density` (Tab que cierra las superficies, capas, arrastre de deslizadores, autoajuste y objetivos táctiles); job `interaction` de `quality-gate.yml` |
| `fps` | CI | `npm run test:fps -w @miguelalrendon/ui -- --workers=1`: fluidez de `NebulaButton` en chromium (job `performance` de `quality-gate.yml`) |
| `check:changed` (fuera de `pipeline.json`) | local: cobertura; CI en `pull_request`: cobertura y mutación | umbral 80 % de cobertura sobre los archivos cambiados y, con `--mutation`, 60 % de mutación; bloquea el `pull_request`; en CI lo corre el job `pipeline` de `quality-gate.yml` con `--mutation` (~11 min) |
| `arch` | activa | `npx depcruise packages/ui/src packages/tokens` con `.dependency-cruiser.cjs`: la librería no importa de `apps` ni de sus pruebas, sin ciclos ni imports sin resolver |
| `integration`, `docdrift` | desactivadas | sin configurar |

## Línea base

- Medida el 2026-11-28 (antes de HITO-003): ≈ 13 % de cobertura y 16,92 % de mutación, `break` en 0.
- La línea base por componente exportado se regenera con `npm run baseline -w @miguelalrendon/ui` y se escribe en [baseline-calidad.md](baseline-calidad.md).

## Umbrales sobre el código nuevo o modificado

- Entorno de pruebas: happy-dom con `@vue/test-utils`; Vitest corre los archivos en paralelo (`fileParallelism`).
- Alcance de cobertura: `packages/ui/src/**/*.{ts,vue}` sin `*.story.vue`, `*.d.ts` ni `src/index.ts`; reporte `packages/ui/coverage/coverage-summary.json`.
- `npm run check:changed -w @miguelalrendon/ui [-- --base <ref>]` selecciona los archivos cambiados (`git diff` contra el ancestro común con `<ref>`, más los no versionados), exige 80 % en líneas, ramas, funciones y sentencias, y, solo con `--mutation` (CI), 60 % de mutación con Stryker sobre solo esos archivos (`reports/stryker-changed.json`). La unidad es el archivo completo. Un archivo no cambiado no se evalúa, aunque tenga cobertura baja. Sin archivos cambiados sale con 0 y aviso.
- Puntaje de mutación por archivo: (`Killed` + `Timeout`) / (`Killed` + `Timeout` + `Survived` + `NoCoverage`); `Ignored` y errores no cuentan; un archivo sin mutantes válidos pasa.
- Códigos de salida: 0 cumple, 1 incumple, 2 argumentos o referencia inválidos.
- En CI corre en los `pull_request` con `--base origin/main`.

## Regresión visual y navegadores

- `npm run story:build -w @miguelalrendon/ui` compila el catálogo de Histoire; Playwright lo levanta solo (`webServer`, puerto 6006, sin reutilizar un servidor previo).
- `npm run test:visual -w @miguelalrendon/ui` (chromium, `@visual`): 48 capturas por componente (6 estados × 8 combinaciones de tema, densidad y movimiento). Tolerancia `maxDiffPixelRatio: 0.001`. Solo compara en CI, donde nunca crea referencias por sí solo y una referencia ausente falla.
- Referencias: viven en `packages/ui/e2e/__screenshots__/`, se generan en CI con `visual-baseline.yml` y se versionan al aprobarlas. La comparación corre solo en CI; en local no se comparan ni se escriben capturas ([ADR 0029](../adr/0029-referencias-de-capturas-versionadas-y-comparacion-en-ci.md)).
- `npm run test:browsers -w @miguelalrendon/ui` (`@browsers`): cada variante sin errores de consola y con altura mínima de 24 px en ambas densidades. Los scripts locales de e2e usan chromium; el job `cross-browser` de `quality-gate.yml` corre en CI las suites en webkit (sin `@visual` ni `@fps`) en una matriz de navegador por 6 fragmentos (`--shard`), y `cross-browser-demo` el e2e de la demo. Edge se cubre con Chromium. WebKit exige librerías del sistema (`sudo npx playwright install-deps webkit`).
- `.github/workflows/visual-baseline.yml`: en `pull_request` corre visual, accesibilidad y navegadores; `workflow_dispatch` regenera las referencias y las sube como artefacto.

## Auditoría de accesibilidad

- `npm run test:a11y -w @miguelalrendon/ui` (chromium, `@a11y`): axe (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) sobre cada historia en las 8 combinaciones de la matriz; cualquier violación falla. Además, `keyboardSuites.ts` aporta las comprobaciones de teclado (cambio de estado con Espacio o Enter, apertura con Enter o flecha y cierre con Escape con retorno del foco), de movimiento reducido (sin transiciones) y de axe sobre las superficies teletransportadas (menú, avisos, tooltip y barra flotante). `NebulaExistentes.browsers.spec.ts` recorre las variantes de los 23 componentes existentes sin spec de navegador propio (sin errores de consola y a 360 px sin desbordar).
- Contraste (axe no tiene regla de contraste no textual): `measureContrast` compara el color computado con el peor píxel del fondo. Texto >= 4,5:1; icono y anillo de foco >= 3:1; los estados deshabilitados están exentos (WCAG 1.4.3). La razón se calcula en `packages/ui/src/utils/quality/contrast.ts`.
- Además se comprueba foco visible con Tab, Enter y Espacio, `aria-label` en solo-icono y `transition-duration` <= 0,01 ms con movimiento reducido.
- Las fixtures de `packages/ui/e2e/fixtures/` solo entran al catálogo con `NEBULA_STORY_FIXTURES=1` (lo fija `playwright.config.ts`) y son controles negativos: una sin etiqueta (`button-name`), una con texto atenuado y una con transparencia excesiva sobre blur.
- La línea `Auditoria WCAG 2.2 AA: pendiente|pasada (fecha)` de `registro-validacion/<Componente>.md` alimenta la columna de [baseline-calidad.md](baseline-calidad.md); la firma humana la escribe quien ejecuta la revisión manual.

## Presupuesto de rendimiento

- `npm run perf -w @miguelalrendon/ui [-- <Nombre> ...]` mide cada punto de entrada de `packages/ui/perf-entries.json` (sin nombres, todos): genera un módulo temporal que reexporta solo esa ruta, lo construye con `packages/ui/vite.perf.config.ts` (modo lib, `vue` externo, sin escribir en `dist/`) y suma con gzip el JavaScript de los chunks iniciales (entrada e imports estáticos) y el CSS. 1 kB = 1000 bytes. Los chunks de `import()` se listan aparte y no tienen presupuesto.
- `packages/ui/perf-budget.json`: `base` (60 kB JS, 10 kB CSS), `cap` (tope de 100 kB JS, 15 kB CSS) y `entries.<Nombre>` con `js`, `css` y `reason`. Una entrada ausente usa la base. Códigos de salida: 0 cumple; 1 el peso supera el límite o un límite mayor que la base no trae `reason`; 2 el peso o el límite superan el tope.
- `packages/ui/perf-heavy.json` lista las bibliotecas pesadas (`pdfjs-dist`, `@tiptap/`, `@vue-flow/`, `frappe-gantt`): si algún módulo de los chunks iniciales viene de `node_modules/<patrón>/` la medición falla (código 1); cargadas con `import()` pasan. Opciones para pruebas: `--heavy <subcadena>` (repetible), `--entries <archivo>` y `--budget <archivo>`.
- Regla: toda biblioteca nueva que supere el límite de una entrada o entre en la lista de pesadas exige un ADR; ampliar un límite pide `reason` en `perf-budget.json` y nunca pasa del tope.
- `npm run test:fps -w @miguelalrendon/ui` (chromium, `@fps`, un solo worker): cuenta `requestAnimationFrame` durante 2 s alternando hover, presionado y `data-theme` sobre `nebulabutton-reposo`; falla bajo 55 fps (referencia 60). Se corre solo y en serie porque la CPU compartida falsea la medida; los scripts `test:visual`, `test:a11y` y `test:browsers` no lo incluyen. Corre en el job `performance` de `quality-gate.yml` y como etapa `fps` (tier ci) de `pipeline.json`.

## Comandos útiles

- `npm test -w @miguelalrendon/ui`: pruebas. `npm run test:coverage -w @miguelalrendon/ui`: pruebas con cobertura.
- `npx stryker run stryker-config.json`: mutación completa de todos los componentes (CI, aviso que no bloquea; Stryker no detecta `stryker-config.json` por sí solo).
- `npm run mutation:changed`: mutación solo de lo cambiado respecto a HEAD, con umbral 60 %. No forma parte del pipeline local; la mutación va en CI.
- `npm run test:interaction -w @miguelalrendon/ui`: specs de interacción en chromium.
- `npm run check:changed -w @miguelalrendon/ui -- --base <ref> [--mutation]`: umbral 80 % de cobertura sobre archivos cambiados; `--mutation` (CI) añade 60 % de mutación.
- `npm run baseline -w @miguelalrendon/ui`: regenera la línea base por componente.
- `node scripts/check-vue-styles.mjs --base <ref>`: estilos quemados en `.vue`.
- `npm run story:dev -w @miguelalrendon/ui`: catálogo de Histoire en desarrollo.
- `npm run test:visual -w @miguelalrendon/ui` y `npm run test:browsers -w @miguelalrendon/ui`: regresión visual y matriz de navegadores.
- `npm run test:a11y -w @miguelalrendon/ui`: auditoría de accesibilidad (`playwright test --project=chromium --grep @a11y`); ver [política de legibilidad](politica-legibilidad.md) y [auditoría con lector de pantalla](auditoria-lector-pantalla.md).
- `npm run perf -w @miguelalrendon/ui -- NebulaButton` y `npm run test:fps -w @miguelalrendon/ui`: peso por punto de entrada y fluidez.
- `plan-lock`: exige plan aprobado para editar `packages/**` y `apps/**`.

## Publicación

- `quality-gate.yml` en pull request suma `npm run build:lib`, `npx commitlint --from origin/<base>` (`commitlint.config.mjs`, convención con las reglas de longitud y de mayúsculas apagadas) y `npx changeset status --since=origin/<base>` (omitido si la rama es `changeset-release/main`).
- `.github/workflows/release.yml` en push a `main`: `verify` (tipos, build, pruebas, BDD y peso), `a11y` (accesibilidad en 6 fragmentos con `--shard`), `version` (`changesets/action` abre el pull request `chore: version packages`) y `publish` (entorno `npm-publish` con revisores, comprobación de la firma de la auditoría con lector de pantalla, `npm run release`, `packages: write` y `registry-url` de GitHub Packages). Sin token guardado: usa `GITHUB_TOKEN`. `.github/workflows/publish-manual.yml` (`workflow_dispatch`, entorno `npm-publish`, idempotente) hace la primera publicación; decisión en ADR 0031.
- Configuración de Changesets: `.changeset/config.json` (`access: public`, `baseBranch: main`, `ignore: ["@miguelalrendon/demo"]`, peers solo cuando salen de rango). Pasos del responsable en [publicar con Changesets](../to-skills/publicar-con-changesets.md); decisión en ADR 0015, 0027 y 0031.
