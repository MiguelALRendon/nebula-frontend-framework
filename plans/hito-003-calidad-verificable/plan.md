# Plan — HITO-003 Calidad verificable

> Producto de `/bossdream-plan`. Referencia: `spec.md` (QUE), `design.md` (diseno y «Contratos que exporta este hito»). Agrupamiento: propuesta del planner confirmada por el usuario.

## Rama
- Rama de origen: main · rama actual y de trabajo: feature/sistema-diseno-nebula
- Decision: main es intocable y no existe `dev`; el usuario eligio una sola rama de trabajo compartida por los 20 hitos

## Commitear al finalizar
- Commitear al finalizar: si
- Al cerrar el hito con todo en verde se commitea en feature/sistema-diseno-nebula, sin push (decision del usuario: dejar rastro por hito)

## Modulo
- tipo: nuevo
- nombre: calidad-verificable

## Razon de ser

Monta la infraestructura que permite dar por terminado un componente: umbrales de cobertura y mutacion con pruebas en happy-dom (US-056), catalogo con regresion visual (US-054), auditoria de accesibilidad (US-055) y presupuesto de rendimiento por punto de entrada (US-057), probada de punta a punta sobre el componente piloto `NButton`.

## Decisiones del usuario aplicables a este plan

- Pruebas: ningun componente sin probar; sin exencion de presentacion/UI; 80 % cobertura y 60 % mutacion sobre todo el codigo nuevo o modificado; qa.mode = costoso; happy-dom con @vue/test-utils (biblia/notas.md).
- Capturas con Playwright en navegador real; referencias solo desde CI; Histoire 1.0.0-beta.2 autorizada (Node >=22.12, Vue >=3.5.26) (biblia/notas.md).
- Bibliotecas pesadas (para AC-057.4): pdfjs-dist, Tiptap, @vue-flow/core, frappe-gantt (biblia/notas.md).
- 24 px tactil: biblia US-051 AC-051.2 (requerimientos.md:1212; AC-051.4 en :1214 dice que 44 px no se exige) y notas.md; ADR 0004 superado en 44 px, lo reemplaza el ADR 0019 de HITO-001.
- Sin remoto de GitHub hasta HITO-020, que ejecuta el usuario (biblia/notas.md).
- Entradas multiples de `packages/ui/vite.config.ts`: las crea HITO-016 (decision del orquestador); HITO-017, 018 y 020 solo agregan su entrada. Este hito no toca ese archivo.

## Dependencias de hitos previos

HITO-001 cerrado (checklist aprobado, AC-066.2): se comprueba en 2.1; si no, detener. HITO-002 no es precondicion de los increments 1 y 4; si lo es del increment 2 en lo relativo al atributo `data-density` (ver 2.1 y spec.md).

## Pruebas simultaneas (directiva del usuario)

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Flujo (que / por que)

Cinco increments: US-056 primero (entorno happy-dom y umbrales, que los demas exigen), luego US-054, US-055, US-057 y el QA Increment final. Cada increment es entregable y verificable por separado.

## Clasificacion

tipo: new   ·   complejidad: large

## Investigacion (research-log)
| Pregunta | Tool/agente | Hallazgo | Como informo el plan |
|---|---|---|---|
| ¿Que entorno de pruebas hay hoy? | Read | `packages/ui/vitest.config.ts:9` usa `environment: 'jsdom'`; `packages/ui/package.json:40` declara jsdom; happy-dom no esta instalado | Increment 1 va primero e instala happy-dom |
| ¿Que muta Stryker hoy? | Read | `stryker-config.json:4-7` solo `stores/**` y `utils/**`; `break: 0` en :16; el instrumentador parsea `.vue` con su parser HTML | Paso 1.4 amplia `mutate`; el `break` no se activa (ADR 0012) |
| ¿Admite la CLI de Stryker 10.1.1 fijar `break`? | Read `node_modules/@stryker-mutator/core/dist/src/stryker-cli.js` | Hay `--mutate` y `--concurrency`; no hay opcion de thresholds | Paso 1.6 evalua el reporte JSON por archivo |
| ¿Hay exencion que cubra componentes `.vue`? | Read bossdream.json:46-54 | Siete exenciones, ninguna de presentacion | Paso 1.3 solo verifica |
| ¿Que existe de e2e/CI y remoto? | Read pipeline.json, quality-gate.yml; `git remote -v` | `e2e` deshabilitado; CI solo typecheck y `npm test`; no hay remoto | Pasos 1.12, 2.8 y 2.9; pregunta abierta 7 |
| ¿Que dice ADR 0014 sobre peso? | Read docs/adr/0014*.md:21-25 | Importacion por componente, diferido con `import()`, medicion por punto de entrada, base 60/10 kB, 60 fps | Increment 4 |
| ¿Que piloto sirve? | Grep index.ts | `NButton` exportado en `packages/ui/src/index.ts:7`; pruebas en `packages/ui/tests/components.test.ts:7`; props en NButton.vue:8-19 | Se usa como piloto con nombre actual |
| ¿Que exporta tokens? | Read packages/tokens/package.json | Exporta `.` y `./index.css`, no `./css/index.css` | Paso 2.3 importa `@nebula/tokens/index.css` |
| ¿Versiones y API de Histoire? | `npm view`, inspeccion del paquete 1.0.0-beta.2 | engines node >=22.12; plugin-vue 1.0.0-beta.2 pide vue ^3.5.26; puerto 6006 en dev y preview; `Story` y `Variant` aceptan prop `id`; `__sandbox.html?storyId=&variantId=` | Contrato de URL en design.md |
| ¿Como se genera la salida de la libreria? | Read packages/ui/vite.config.ts | Entrada unica `src/index.ts`; `cssCodeSplit: false` | Paso 4.5 usa config separada solo para medicion |

## Impacto cross-flow
| Flujo afectado | Verificado con | ¿Choca? | Mitigacion |
|---|---|---|---|
| `packages/ui/tests/*.test.ts` (jsdom) | Read | Posible: algun test puede depender de jsdom | Paso 1.1 corre la suite completa tras el cambio y corrige diferencias |
| `pipeline.json` etapa `e2e` (deshabilitada) | Read | No: se deja deshabilitada | Playwright corre con los scripts del contrato; se declara en cada increment |
| `stryker-config.json` | Read | Si: nuevo `mutate` y concurrencia; la etapa `mutation` tarda mas | Paso 1.4; `break` sigue en 0 |
| `.github/workflows/quality-gate.yml` | Read | Si: se anade el paso `check:changed` | Paso 1.12 |
| `packages/ui/tsconfig.build.json` (incluye `src/**/*.vue`) | Read | Si: las historias entrarian en `dist` | Paso 2.4 excluye `**/*.story.vue` |
| HITO-019 (renombrado) | notas.md | Si: `NButton` pasa a `NebulaButton` | HITO-019 renombra historia, specs, capturas, ids y entrada de peso |

## Deuda tecnica (informativa, NO bloqueante)
| Id (docs/TECH_DEBT.md) | ¿Se paga en este plan? |
|---|---|
| TD-02 (pruebas y umbrales) | Parcial: umbral sobre codigo cambiado y `charts/**` en cobertura (1.1, 1.5); pruebas de contrato de los 26 quedan en HITO-019 |
| TD-03 (Stryker, `bdd`, `arch`) | Parcial: `mutate` ampliado (1.4); `break` y `arch` no |
| TD-20 (ARIA y teclado) | Solo la herramienta de auditoria (Increment 3); correcciones en sus hitos |
| TD-25 (una entrada, `sideEffects`) | No: las entradas multiples son de HITO-016; la medicion (4.1) no mide el tree-shaking desde la raiz |
| TD-27 (`setupFiles`, polyfills, `include`) | Si: paso 1.1 |
| TD-30 (Prettier, comentarios) | No: queda para HITO-019 |

## Increments

### Increment 1: Umbrales de cobertura y mutacion (US-056) — cubre AC-056.1, AC-056.2, AC-056.3
- Justificacion / fuentes: US-056 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1311`; sin dependencias (:1320). Va primero porque Increments 2 a 4 exigen pruebas en happy-dom y umbrales.
- Pasos:
  - [ ] 1.1 En `packages/ui/package.json` anadir devDependency `happy-dom` `^21` (21.0.4, engines node >=20, consultado 2026-12-04). En `packages/ui/vitest.config.ts`: `environment: 'happy-dom'`, `fileParallelism: true`, `setupFiles: ['tests/setup.ts']` (crear ese archivo con polyfills de `matchMedia` y `ResizeObserver` solo si faltan), `coverage.include: ['src/**/*.{ts,vue}']`, `coverage.exclude: ['src/**/*.story.vue','src/**/*.d.ts','src/index.ts']`, `coverage.reporter: ['text','html','json-summary']`. Verificacion: `npm test -w @nebula/ui` pasa y existe `packages/ui/coverage/coverage-summary.json`. Fuente: `packages/ui/vitest.config.ts:9-11`; TD-27; porque: jsdom 31 exige Node >=22.22.2 y el repo usa 22.22.1
  - [ ] 1.2 Quitar `jsdom` de `packages/ui/package.json:40` y regenerar `package-lock.json` con `npm install`. Verificacion: `grep -n jsdom packages/ui/package.json packages/ui/vitest.config.ts` sin resultados. Fuente: packages/ui/package.json:40; porque: dos entornos DOM generan resultados distintos
  - [ ] 1.3 VERIFICAR (sin cambiar) que ninguna exencion de `bossdream.json > testing.exemptions` cubre archivos `.vue`. Verificacion: la lista leida se copia en el Reporte. Fuente: bossdream.json:46-54; porque: «ningun componente sin probar» (notas.md)
  - [ ] 1.4 En `stryker-config.json` dejar `mutate` con `stores/**/*.ts`, `utils/**/*.ts`, `components/**/*.vue`, `charts/**/*.vue` y la exclusion `!packages/ui/src/**/*.story.vue`; anadir `"concurrency": 4` (la maquina de desarrollo tiene 12 nucleos) y dejar `thresholds.break` en 0. Stryker solo muta el `<script>` de un `.vue`, no la plantilla. Verificacion: `npx stryker run stryker-config.json --mutate packages/ui/src/components/NButton.vue` corre y reporta puntaje. Fuente: stryker-config.json:4-16; porque: ADR 0012 difiere el `break`
  - [ ] 1.5 Crear la logica pura `packages/ui/src/utils/quality/thresholds.ts` (seleccion de archivos, evaluacion 80/60; sintaxis borrable, sin imports sin extension) y el ejecutable `scripts/check-changed-thresholds.mjs`, que la importa con extension `.ts` (Node 22.22.1 quita tipos sin flag). Seleccion: `git diff --name-only --diff-filter=ACMR $(git merge-base <base> HEAD)` mas `git ls-files --others --exclude-standard`, filtrado a `packages/ui/src/**/*.{ts,vue}` con las mismas exclusiones de 1.1; `--base` por defecto `main`; la raiz del repo se resuelve desde `import.meta.url`. Cobertura: corre `npm test -w @nebula/ui` y lee `coverage-summary.json`; falla (exit 1) si un archivo cambiado tiene menos de 80 % en lineas, ramas, funciones o sentencias, o no aparece en el reporte. Sin archivos cambiados: exit 0 con aviso. La granularidad es el archivo completo (pregunta abierta 8). Agregar `"check:changed": "node ../../scripts/check-changed-thresholds.mjs"` en packages/ui/package.json. Verificacion: con un archivo temporal cambiado al 75 % sale con 1 y lo nombra; un archivo no cambiado con baja cobertura no aparece. Fuente: docs/adr/0012-umbrales-de-calidad-y-pipeline.md; requerimientos.md:1328; porque: AC-056.1 y AC-056.2
  - [ ] 1.6 Segunda fase del mismo script: escribe `reports/stryker-changed.json` (copia de `stryker-config.json` con `mutate` = archivos cambiados y reporter `json` anadido; `reports/` ya esta en .gitignore), ejecuta `npx stryker run reports/stryker-changed.json`, lee `reports/mutation/mutation.json` y falla si algun archivo con mutantes validos puntua menos de 60 %. Verificacion: sobre un cambio en `NButton.vue` imprime el puntaje y sale 0 con >= 60; una prueba unitaria con reporte sintetico a 59 % da fallo. Fuente: stryker-cli.js (no existe opcion de thresholds); porque: AC-056.1
  - [ ] 1.7 Crear `scripts/baseline-report.mjs` (script `"baseline"` en packages/ui/package.json) que escribe `docs/catalog/baseline-calidad.md` con cobertura y mutacion de cada `.vue` exportado en `packages/ui/src/index.ts`. Verificacion: el archivo lista 26 filas (22 componentes en :6-27 y 4 graficas en :30-33) con porcentajes; si HITO-002 agrego exportaciones, el numero coincide con `grep -c "export { default as" packages/ui/src/index.ts`. Fuente: packages/ui/src/index.ts:6-33; porque: AC-056.2/AC-056.3 necesitan linea base; HITO-019 parte de ella
  - [ ] 1.8 Gherkin `tests/features/hito003-us056.feature` y steps `tests/steps/hito003-us056.steps.ts` (cucumber.js:1): @borde «archivo cambiado al 75 % de cobertura no cumple», @borde «archivo no cambiado con 13 % no bloquea», @error «mutacion 59 % falla», @happy «80 % y 60 % cumple», con `@cubre`. Verificacion: `npx cucumber-js` en verde. Fuente: plans/_TEMPLATE/example.feature
  - [ ] 1.9 Pruebas unitarias de `utils/quality/thresholds.ts` en `packages/ui/tests/thresholds.test.ts` con test-gen: 79.99 falla, 80 pasa, 59 falla, 60 pasa, archivo ausente del reporte falla, lista vacia pasa, historias excluidas. Verificacion: `npm run check:changed -w @nebula/ui` en verde sobre ese archivo. Porque: la compuerta debe probarse
  - [ ] 1.10 Prueba del piloto: crear `packages/ui/tests/NButton.test.ts` con `mount` de @vue/test-utils: variantes `filled`/`bordered`, `size` sm/md/lg, solo-icono con `label` expone `aria-label` y con slot no, `loading` deshabilita y pone `aria-busy`, `disabled` no emite `click`, `danger`, `forceState`. Mover aqui el bloque `NButton` de `components.test.ts:7`. Verificacion: cobertura de NButton.vue >= 80 % y mutacion >= 60 con el comando de 1.4. Fuente: packages/ui/src/components/NButton.vue:8-38; porque: la presentacion se prueba (sin exencion)
  - [ ] 1.11 doc-check: actualizar `docs/catalog/quality-pipeline.md` (happy-dom, alcance de cobertura y mutacion, `check:changed`, `baseline`) y `docs/ARCHITECTURE.md`. Verificacion: `grep -n jsdom docs/catalog/quality-pipeline.md` sin resultados. Fuente: docs/catalog/quality-pipeline.md
  - [ ] 1.12 En `.github/workflows/quality-gate.yml` poner `fetch-depth: 0` en el checkout y anadir tras `Test` el paso `npm run check:changed -w @nebula/ui -- --base origin/main` solo en `pull_request`. Verificacion local equivalente: `npm run check:changed -w @nebula/ui -- --base main` sale con 0 o 1 segun los umbrales; la ejecucion en GitHub queda diferida (pregunta abierta 7). Fuente: .github/workflows/quality-gate.yml:9-20; porque: sin un punto de ejecucion el umbral de AC-056.1 no bloquea nada
- Conexiones: gherkin-gen (1.8), test-gen (1.9, 1.10), docs-rewrite (1.11)
- Pipeline del increment: build=`npm run typecheck`; theme-check; gherkin; unit=`npm test -w @nebula/ui`; bdd=`npx cucumber-js`; mutation=`npx stryker run stryker-config.json`; `npm run check:changed -w @nebula/ui`
- Criterio de aceptacion: AC-056.1 y AC-056.2 verificables; AC-056.3 habilitado (baseline y mecanismo; cumplimiento en HITO-019)
- Verificacion funcional: no aplica navegador; se ejecuta `check:changed` con un archivo al 75 % (falla) y otro al 85 % (pasa) y se muestra la salida.
- Revision de planeacion: PASO (segunda pasada independiente 2026-12-04: hallazgos corregidos; correcciones sin tercera revision)

### Increment 2: Catalogo y regresion visual (US-054) — cubre AC-054.1, AC-054.2, AC-054.3
- Justificacion / fuentes: US-054 en `requerimientos.md:1267`; depende de US-066 (:1276). Alcance: infraestructura y piloto NButton. Nombres, rutas y URL: design.md «Contratos que exporta este hito».
- Pasos:
  - [ ] 2.1 VERIFICAR precondiciones y detener si falla alguna: `docs/catalog/checklist-validacion-componentes.md` existe y su registro de aprobacion esta firmado (AC-066.2); `grep -rn "data-density" packages/tokens/css` devuelve el bloque compacto de HITO-002 (sin el, las capturas compactas serian identicas a las comodas). Fuente: requerimientos.md:1276; plans/hito-002-requisitos-comunes/plan.md (paso 1.1, 1.3)
  - [ ] 2.2 En `packages/ui/package.json` anadir devDependencies `histoire` `1.0.0-beta.2` y `@histoire/plugin-vue` `1.0.0-beta.2`; `engines: { "node": ">=22.12" }` en el package.json raiz; subir `peerDependencies.vue` a `>=3.5.26`; scripts `story:dev`, `story:build`, `story:preview`; anadir `.histoire/`, `test-results/`, `playwright-report/` a `.gitignore`. Verificacion: `npx histoire --version` en `packages/ui` imprime 1.0.0-beta.2 y `npm ls vite` sin conflictos de peer. Fuente: biblia/notas.md; docs/adr/0013; `npm view` 2026-12-04
  - [ ] 2.3 Crear `packages/ui/histoire.config.ts` (plugin `HstVue`, `setupFile: 'histoire.setup.ts'`) y `packages/ui/histoire.setup.ts` que importa `@nebula/tokens/index.css`. Tema, densidad y movimiento se aplican sobre `document.documentElement.dataset` (`theme` = `light`|`dark`, `density` = `comfortable`|`compact`, `motion` = `reduce`). Verificacion: `npm run story:build -w @nebula/ui` termina sin errores y `npm run story:dev` sirve en `http://localhost:6006` con los tokens aplicados. Fuente: packages/tokens/package.json (exports); packages/tokens/css/tokens.css:76,162; packages/ui/src/stores/theme.ts:22-23
  - [ ] 2.4 Crear `packages/ui/src/components/NButton.story.vue` con `<Story id="nbutton">` y un `<Variant id="nbutton-<estado>">` por estado: `reposo`, `hover`, `presionado`, `foco`, `deshabilitado`, `cargando` (hover, presionado y foco via `forceState`), cada uno mostrando `filled`/`bordered`, `size` sm/md/lg, `danger` y solo-icono con `label`, dentro de un contenedor con `data-testid="story-root"`. Excluir `src/**/*.story.vue` en `packages/ui/tsconfig.build.json`. Verificacion: Playwright abre las seis URL del contrato en claro y oscuro y `story-root` es visible (si `__sandbox.html` exige parametros adicionales, anotarlos en el contrato); `npm run build:lib` no deja archivos `*.story*` en `dist/`. Fuente: NButton.vue:8-19; biblia/entendimiento.md:105; porque: AC-054.1
  - [ ] 2.5 Anadir devDependency `@playwright/test` (1.65.x), `npx playwright install chromium firefox webkit`, y crear `packages/ui/playwright.config.ts`: `testDir: 'e2e'`, `workers: 4`, `fullyParallel: true`, `baseURL: 'http://localhost:6006'`, `webServer` con `npx histoire build && npx histoire preview --port 6006` (`reuseExistingServer: !process.env.CI`), proyectos `chromium`, `firefox`, `webkit`, `maxDiffPixelRatio: 0.01` (supuesto — calibrar), `snapshotPathTemplate` hacia `e2e/__screenshots__/` si `process.env.CI` y hacia `e2e/.local-screenshots/` (en .gitignore) si no, `updateSnapshots: 'none'` en CI. Scripts segun el contrato. `pipeline.json` e2e sigue `enabled: false`. Verificacion: `npx playwright test --list` en `packages/ui` lista specs en los tres proyectos. Fuente: https://playwright.dev/docs/test-snapshots; ADR 0013
  - [ ] 2.6 Crear `packages/ui/src/utils/quality/matrix.ts` con `buildMatrix()`: 8 combinaciones (tema 2 × densidad 2 × movimiento 2); y `packages/ui/e2e/matrix.ts` que lo reexporta y define `applyCombo(page, combo)` (`emulateMedia({ reducedMotion })` y los atributos de 2.3). Verificacion: prueba 2.11 (`length === 8`, ids unicos). Fuente: requerimientos.md:1282; porque: AC-054.3
  - [ ] 2.7 Crear `packages/ui/e2e/NButton.visual.spec.ts` (titulos con `@visual`) que recorre las seis variantes por `buildMatrix()` con `toHaveScreenshot` (48 capturas). Verificacion local: `npm run test:visual -w @nebula/ui -- --update-snapshots` crea 48 archivos en `.local-screenshots/`; una segunda corrida pasa. Fuente: https://playwright.dev/docs/test-snapshots; porque: AC-054.2
  - [ ] 2.8 Crear `.github/workflows/visual-baseline.yml` (ubuntu-latest, Node 22.x, `npm ci`, `npx playwright install --with-deps chromium firefox webkit`): `pull_request` corre `test:visual`, `test:a11y` y `test:browsers` (sus specs llegan en 3.2-3.4 y 2.13; los scripts se declaran en 2.5 y hasta entonces llevan `--pass-with-no-tests`) y falla ante diferencias o referencias ausentes; `workflow_dispatch` corre `test:visual -- --update-snapshots=all` y sube `packages/ui/e2e/__screenshots__/` como artefacto. La persona descarga el artefacto y lo commitea: ese commit revisado es la aprobacion; nunca se versionan capturas generadas en local. Verificacion: YAML valido (`python3 -c "import yaml,sys;yaml.safe_load(open(sys.argv[1]))" <archivo>`) y cada `run` ejecutado a mano con `CI=1`, borrando despues las capturas. La corrida real en GitHub queda diferida (pregunta abierta 7). Nota: `workflow_dispatch` solo es invocable cuando el workflow esta en la rama por defecto. Fuente: .github/workflows/quality-gate.yml; biblia/notas.md
  - [ ] 2.9 Probar la compuerta en local: con referencias locales creadas (2.7), cambiar temporalmente un `box-shadow` de NButton.vue (:47) y correr `test:visual`: debe fallar mostrando el diff; revertir y volver a verde. Verificacion: ambos logs en el Reporte. Fuente: requerimientos.md:1281; porque: AC-054.2
  - [ ] 2.10 Gherkin `tests/features/hito003-us054.feature` y steps `tests/steps/hito003-us054.steps.ts`: @borde «cambio de sombra sin aprobar falla», @borde «matriz incluye movimiento reducido», @error «historia sin spec visual falla», @happy «historia con seis estados en claro y oscuro», con `@cubre`. Verificacion: `npx cucumber-js` en verde
  - [ ] 2.11 Pruebas unitarias en `packages/ui/tests/matrix.test.ts`: 8 combinaciones, sin duplicados; y regla de AC-054.3: todo `src/**/*.story.vue` tiene `e2e/<Nombre>.visual.spec.ts` que usa `buildMatrix` (falla si falta). Verificacion: borrar temporalmente el spec del piloto pone la prueba en rojo. Porque: la matriz se exige en cada componente catalogado
  - [ ] 2.12 doc-check: crear `docs/catalog/catalogo-visual.md` (anadir historia, ids, aprobar capturas) y `docs/catalog/registro-validacion/NButton.md` desde `_plantilla.md` de HITO-001. Verificacion: ambos archivos enlazados desde `docs/ARCHITECTURE.md`
  - [ ] 2.13 AC-051.3 (diferido por HITO-002 paso 1.7 a la matriz de navegadores de este hito): `packages/ui/e2e/NButton.browsers.spec.ts` (titulo `@browsers`) abre las seis variantes sin errores de consola y comprueba altura >= 24 px en ambas densidades; script `test:browsers` en `chromium`, `firefox` y `webkit` (Edge queda cubierto por Chromium: supuesto — pregunta abierta 9). Verificacion: salida verde de los tres proyectos. Fuente: docs/adr/0011-navegadores-evergreen.md; requerimientos.md:1213
- Conexiones: gherkin-gen (2.10), test-gen (2.11), docs-rewrite (2.12)
- Pipeline del increment: build, theme-check, gherkin, unit, bdd, mutation, `check:changed`; `test:visual` y `test:browsers` (fuera de pipeline.json)
- Criterio de aceptacion: AC-054.1 y AC-054.3 verificables sobre el piloto; AC-054.2 verificado en local, con la corrida en CI diferida a que exista remoto
- Verificacion funcional (Playwright sobre Histoire): (1) abrir las seis variantes en claro; (2) aplicar `data-theme="dark"` y repetir; (3) con movimiento reducido, `transition-duration` computada de `.btn` <= 0.01 ms; (4) `test:visual` genera 48 capturas y el cambio de sombra falla.
- Revision de planeacion: PASO (segunda pasada independiente 2026-12-04: hallazgos corregidos; correcciones sin tercera revision)

### Increment 3: Auditoria de accesibilidad (US-055) — cubre AC-055.1 a AC-055.5
- Justificacion / fuentes: US-055 en `requerimientos.md:1288`; sin dependencias (:1297). Se ejecuta sobre las historias del Increment 2.
- Pasos:
  - [ ] 3.1 Anadir devDependency `@axe-core/playwright` (pregunta abierta 2) en `packages/ui/package.json`. Verificacion: `npx playwright test --list` carga un spec que lo importa. Fuente: https://github.com/dequelabs/axe-core-npm/tree/develop/packages/playwright; porque: ADR 0010 pide WCAG 2.2 AA
  - [ ] 3.2 Crear `packages/ui/e2e/a11y.ts` con `auditStory(page, storyUrl, combo?)`: `new AxeBuilder({ page }).include('[data-testid="story-root"]').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()`; falla con cualquier violacion y tambien con resultados `incomplete` de `color-contrast` que no esten cubiertos por `measureContrast` (3.3). Fixture `packages/ui/e2e/fixtures/IconSinEtiqueta.story.vue` (id `fixture-sin-etiqueta`). Verificacion: sobre las variantes de NButton 0 violaciones; sobre la fixture devuelve `button-name`. Fuente: https://github.com/dequelabs/axe-core/blob/develop/doc/API.md#axe-core-tags; porque: AC-055.1
  - [ ] 3.3 Contraste (axe no tiene regla de contraste no textual): `packages/ui/src/utils/quality/contrast.ts` (razon WCAG) y en `e2e/a11y.ts` `measureContrast(page, locator, tipo)`, que toma el color computado de texto, icono (`color` del svg) o anillo de foco (`outline-color`) y lo compara con el peor pixel del fondo (captura del elemento con el primer plano transparente, leida en un canvas del navegador, sin dependencia nueva; necesario por los degradados de `.v-filled`). `packages/ui/e2e/NButton.a11y.spec.ts` (`@a11y`) recorre `buildMatrix()`: texto >= 4.5, icono y anillo de foco >= 3. Estados deshabilitados exentos (WCAG 1.4.3). Si el piloto incumple, se corrige con tokens en NButton/`@nebula/tokens`; si la correccion contradice DESIGN.md, no se edita DESIGN.md: se detiene y se anota en DEMO-NOTES.md. Verificacion: spec verde; una fixture con contraste 4.0 lo pone rojo. Fuente: requerimientos.md:1302; porque: AC-055.2
  - [ ] 3.4 En el mismo spec: Tab enfoca el boton y el `outline` es visible (NButton.vue:71); Enter y Space disparan `click`; solo-icono tiene `aria-label` (NButton.vue:32); con movimiento reducido `transition-duration` computada <= 0.01 ms. Verificacion: 4 pruebas verdes; la fixture sin etiqueta pone roja la de etiqueta. Fuente: packages/tokens/css/base.css:67; porque: AC-055.3
  - [ ] 3.5 Crear `docs/catalog/politica-legibilidad.md` («si blur, sombra o transparencia bajan el contraste bajo 4.5:1 o 3:1 se reduce el efecto, no el contraste») y la fixture `e2e/fixtures/BotonSobreBlur.story.vue` (NButton sobre superficie translucida con `backdrop-filter` y valores de tokens) medida con `measureContrast` en claro y oscuro. Verificacion: una variante de la fixture con transparencia excesiva falla. Fuente: requerimientos.md:1304; porque: AC-055.4
  - [ ] 3.6 Crear `docs/catalog/auditoria-lector-pantalla.md` con el guion manual (NVDA + Firefox y VoiceOver + Safari, supuesto — verificar, pregunta abierta 10): pasos, lectura esperada, y que antes de cada version «El desarrollador» corre `test:a11y` y firma fecha y resultado en `docs/catalog/registro-validacion/<Componente>.md`, linea `Auditoria WCAG 2.2 AA: pendiente|pasada (fecha)`. El piloto queda `pendiente` hasta la firma humana. Verificacion: la linea existe en registro-validacion/NButton.md. Fuente: requerimientos.md:1301; porque: AC-055.1
  - [ ] 3.7 Anadir a `scripts/baseline-report.mjs` la columna «auditoria WCAG 2.2 AA» leida de esa linea (`pendiente` si no hay registro). Verificacion: `npm run baseline -w @nebula/ui` muestra la columna con `pendiente` para NButton. AC-055.5 queda habilitado; se cumple al cierre de la epica. Fuente: requerimientos.md:17, :1305
  - [ ] 3.8 Gherkin `tests/features/hito003-us055.feature` y steps `tests/steps/hito003-us055.steps.ts`: @borde «contraste 4.0:1 se rechaza», @borde «icono 3:1 se acepta», @error «boton solo-icono sin etiqueta falla», @borde «movimiento reducido sin transiciones», @happy «piloto sin violaciones», con `@cubre`
  - [ ] 3.9 Pruebas unitarias en `packages/ui/tests/contrast.test.ts`: 4.5 limite, 4.49 rechaza, 3.0 aceptado para controles, 2.99 rechaza, blanco/negro 21. Fuente: https://www.w3.org/TR/WCAG22/#contrast-minimum
  - [ ] 3.10 doc-check: actualizar `docs/catalog/quality-pipeline.md` con `test:a11y` (`playwright test --project=chromium --grep @a11y`). Verificacion: el comando documentado corre en verde
- Conexiones: gherkin-gen (3.8), test-gen (3.9), docs-rewrite (3.10)
- Pipeline del increment: build, theme-check, gherkin, unit, bdd, mutation, `check:changed`; `test:a11y`
- Criterio de aceptacion: AC-055.1 (automatica; la manual queda guionizada y pendiente de firma) a AC-055.4 verificables sobre el piloto; AC-055.5 habilitado
- Verificacion funcional (Playwright sobre Histoire): (1) `auditStory` sobre el piloto, 0 violaciones; (2) Tab y foco visible; (3) la fixture sin etiqueta falla `button-name`; (4) movimiento reducido con transicion cero.
- Revision de planeacion: PASO (segunda pasada independiente 2026-12-04: hallazgos corregidos; correcciones sin tercera revision)

### Increment 4: Presupuesto de rendimiento (US-057) — cubre AC-057.1 a AC-057.4
- Justificacion / fuentes: US-057 en `requerimientos.md:1334`; sin dependencias (:1343); ADR 0014:21-25.
- Pasos:
  - [ ] 4.1 Crear `packages/ui/perf-entries.json` (`{ "NButton": "src/components/NButton.vue" }`) y `scripts/measure-entry-weight.mjs`: acepta nombres como argumentos (sin argumentos, todas); por cada entrada genera en un directorio temporal propio (`mkdtemp`) un modulo que reexporta solo esa ruta (`export { default } from` para `.vue`, `export * from` para `.ts`), construye con la API `build()` de Vite usando `vite.perf.config.ts`, y suma con `zlib.gzipSync` el JS de los chunks iniciales (entrada e imports estaticos) y el CSS; los chunks de `import()` se listan aparte. 1 kB = 1000 bytes. Script `"perf": "node ../../scripts/measure-entry-weight.mjs"`. Verificacion: `npm run perf -w @nebula/ui -- NButton` imprime kB JS y CSS gzip, ambos > 0. Fuente: docs/adr/0014:24; porque: AC-057.1
  - [ ] 4.2 Crear `packages/ui/perf-budget.json` (formato en design.md) y la logica pura `packages/ui/src/utils/quality/budget.ts`: limite = `entradas.<Nombre>` o `base` (60/10); exit 1 si el peso supera el limite o un limite > base no trae `motivo`; exit 2 si peso o limite superan el tope (100/15). Verificacion: pruebas 4.7. Fuente: requerimientos.md:1348-1349; porque: AC-057.2 y AC-057.3
  - [ ] 4.3 Crear `packages/ui/perf-heavy.json` (`pdfjs-dist`, `@tiptap/`, `@vue-flow/`, `frappe-gantt`) y en el script fallar si algun `moduleIds` de los chunks iniciales pertenece a `node_modules/<patron>`. Como esas bibliotecas aun no estan instaladas, la prueba negativa usa `--heavy <patron>` apuntando a un modulo de la fixture `packages/ui/e2e/fixtures/heavy/` importado estaticamente (falla) y con `import()` (pasa), registrada en `e2e/fixtures/perf-entries.json` via `--entries`. Verificacion: ambos resultados en el Reporte; `npm run perf -- NButton` pasa. Fuente: docs/adr/0014:22; biblia/notas.md; porque: AC-057.4
  - [ ] 4.4 Crear `packages/ui/e2e/NButton.perf.spec.ts` (`@fps`): cuenta `requestAnimationFrame` durante 2 s alternando hover/presionado y el atributo `data-theme` sobre la variante `nbutton-reposo`; falla bajo 55 fps (supuesto — pregunta abierta 6). Script `"test:fps": "playwright test --project=chromium --grep @fps --workers=1"`; los demas scripts no lo incluyen. Verificacion: el spec imprime los fps medios. Fuente: docs/adr/0014:25; porque: US-057 «60 fps como referencia»
  - [ ] 4.5 Crear `packages/ui/vite.perf.config.ts` (plugin vue, modo lib ES, `external: ['vue']`, sin escribir en `dist/`), usada solo por 4.1. No se modifica `packages/ui/vite.config.ts`: las entradas multiples publicadas son de HITO-016. Verificacion: `git status` limpio sobre vite.config.ts y `npm run build:lib` sigue produciendo `dist/nebula-ui.js` y `dist/style.css`
  - [ ] 4.6 Gherkin `tests/features/hito003-us057.feature` y steps `tests/steps/hito003-us057.steps.ts`: @borde «60 kB exactos pasa», @borde «61 kB falla», @borde «101 kB falla aun con motivo», @error «una biblioteca pesada importada estaticamente falla», @happy «NButton dentro del presupuesto», con `@cubre`
  - [ ] 4.7 Pruebas unitarias en `packages/ui/tests/budget.test.ts` de `evaluarPresupuesto` y de la deteccion de pesadas sobre `moduleIds` sinteticos: 60 pasa, 61 falla, 100 con motivo pasa, limite > base sin motivo falla, 101 falla, CSS 10/10.1/15/15.1. Porque: AC-057.2 a AC-057.4
  - [ ] 4.8 doc-check: documentar en `docs/catalog/quality-pipeline.md` `perf`, `test:fps`, perf-budget.json y la regla de ADR por biblioteca nueva. Verificacion: los comandos documentados corren
- Conexiones: gherkin-gen (4.6), test-gen (4.7), docs-rewrite (4.8)
- Pipeline del increment: build, theme-check, gherkin, unit, bdd, mutation, `check:changed`; `perf`; `test:fps`
- Criterio de aceptacion: AC-057.1 a AC-057.4 verificables sobre NButton y fixtures
- Verificacion funcional: (1) `test:fps` sobre el piloto; (2) `perf` imprime el peso de NButton dentro del presupuesto; (3) la fixture con importacion estatica pesada falla.
- Revision de planeacion: PASO (segunda pasada independiente 2026-12-04: hallazgos corregidos; correcciones sin tercera revision)

### Increment 5 (ultimo): QA Increment - cubre AC-054.1 a AC-057.4
- Justificacion / fuentes: ultimo increment obligatorio de `/bossdream-plan`; `bossdream.json > qa.mode` = costoso.
- Pasos:
  - [ ] 5.1 Ejecutar la skill `bossdream-core:qa-increment`: inventario de pruebas, QA Manager, `bossdream-core:qa-run` en modo costoso, Test Critic y re-verificacion. Casos reales: umbrales (1.5, 1.6), matriz (2.6), contraste (3.3, 3.9), presupuesto (4.2, 4.3), NButton (1.10), visuales (2.7), navegadores (2.13), a11y (3.2-3.5), peso (4.1) y fps (4.4). Verificacion: veredicto del QA Manager adjunto
  - [ ] 5.2 PRUEBAS SIMULTANEAS OBLIGATORIAS: el Test Inventory marca por caso si es paralelizable (sin estado compartido ni orden). Se ejecutan en simultaneo, dentro de cada ejecutor: Vitest (`fileParallelism`), Playwright (`workers: 4`; capturas y accesibilidad en una sola invocacion `npx playwright test --project=chromium --grep "@visual|@a11y"`) y Stryker (`concurrency`). Se serializa con motivo escrito: medicion de peso (builds de Vite que compiten por CPU y memoria; se mide una entrada a la vez) y fps (la CPU compartida falsea el resultado, `--workers=1`). Fuente: instruccion del usuario en `/bossdream-plan`
  - [ ] 5.3 El Reporte de Desarrollo incluye la tabla «paralelo / serial / motivo» con tiempos de cada tanda (Vitest, Playwright, Stryker, peso, fps)
  - [ ] 5.4 Skill `bossdream-core:flow-test-gen` para los flujos «cambio visual → falla captura → regeneracion → aprobacion → verde» (en local mientras no haya remoto) y «presupuesto superado → ampliacion con motivo → tope»
- Conexiones: `bossdream-core:qa-increment`, `bossdream-core:qa-run`, `bossdream-core:flow-test-gen`
- Pipeline del increment: `test-checks` en verde con veredicto `QA VERDICT: ACCEPTED`
- Criterio de aceptacion: veredicto ACCEPTED sin razones abiertas y reporte con la tabla paralelo/serial; ninguna prueba paralelizable corrida en serie sin justificacion
- Verificacion funcional: la ejecuta `qa-run` (Playwright sobre las historias; sin base de datos)
- Revision de planeacion: PASO (segunda pasada independiente 2026-12-04: hallazgos corregidos; correcciones sin tercera revision)
