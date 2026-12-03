# Plan — HITO-003 Calidad verificable

> Producto de `/bossdream-plan`. Referencia: `spec.md` (QUE), `design.md` (diseno). Agrupamiento: propuesta del planner confirmada por el usuario.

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

- Pruebas: ningun componente sin probar; sin exencion de presentacion/UI; 80 % cobertura y 60 % mutacion sobre todo el codigo nuevo o modificado; qa.mode = costoso; happy-dom con @vue/test-utils (biblia/notas.md:7).
- Capturas con Playwright en navegador real; referencias solo desde CI; Histoire 1.0.0-beta.2 autorizada (Node >=22.12, Vue >=3.5.26) (biblia/notas.md:8).
- Bibliotecas pesadas (para AC-057.4): pdfjs-dist, Tiptap, @vue-flow/core, frappe-gantt (biblia/notas.md:9).
- 24 px tactil: biblia US-051 AC-051.2 (requerimientos.md:1212; AC-051.4 en :1214 dice que 44 px no se exige) y notas.md; ADR 0004 superado en 44 px, lo reemplaza el ADR 0019 de HITO-001.

## Dependencias de hitos previos

HITO-001 cerrado (checklist aprobado, AC-066.2): supuesto — verificar que existe `docs/catalog/checklist-validacion-componentes.md`; si no, detener. HITO-002 no es precondicion tecnica (ver spec.md).

## Pruebas simultaneas (directiva del usuario)

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Flujo (que / por que)

Cinco increments: US-056 primero (entorno happy-dom y umbrales, que los demas exigen), luego US-054, US-055, US-057 y el QA Increment final. Cada increment es entregable y verificable por separado.

## Clasificacion

tipo: new   ·   complejidad: large

## Investigacion (research-log)
| Pregunta | Tool/agente | Hallazgo | Como informo el plan |
|---|---|---|---|
| ¿Que entorno de pruebas hay hoy? | Read | `packages/ui/vitest.config.ts:9` usa `environment: 'jsdom'`; `packages/ui/package.json:40` declara jsdom; happy-dom no esta en package.json ni node_modules | Increment 1 va primero e instala happy-dom |
| ¿Que muta Stryker hoy? | Read | `stryker-config.json:4-7` solo `stores/**` y `utils/**`; `break: 0` en :16 | Paso 1.4 amplia `mutate`; el `break` no se activa (ADR 0012) |
| ¿Hay exencion que cubra componentes `.vue`? | Read bossdream.json:30-38 | Siete exenciones, ninguna de presentacion; la politica de «presentacion/UI» era la de test-gen, no un campo de bossdream.json | Paso 1.3 solo verifica |
| ¿Que existe de e2e/CI? | Read pipeline.json:68-73, quality-gate.yml:9-20 | `e2e` deshabilitado; CI solo typecheck y `npm test` | Pasos 2.5, 2.8 y 2.9 crean config, workflow y compuerta |
| ¿Que dice ADR 0014 sobre peso? | Read docs/adr/0014*.md:21-30 | Medicion por punto de entrada, base 60/10 kB, diferido con `import()`, ADR por biblioteca pesada | Increment 4 |
| ¿Que piloto sirve? | Grep index.ts | `NButton` exportado en `packages/ui/src/index.ts:7`; ya tiene pruebas en `packages/ui/tests/components.test.ts:7` | Se usa como piloto con nombre actual |
| ¿Como se genera salida de la libreria? | Read packages/ui/vite.config.ts | Entrada unica `src/index.ts`; `external` incluye lucide-vue-next (HITO-002 lo migra) | Paso 4.5 agrega entradas por componente solo para medicion (config separada) |

## Impacto cross-flow
| Flujo afectado | Verificado con | ¿Choca? | Mitigacion |
|---|---|---|---|
| `packages/ui/tests/components.test.ts` (jsdom) | Read | Posible: algunos tests pueden depender de jsdom | Paso 1.1 corre la suite completa tras el cambio y corrige diferencias |
| `pipeline.json` etapa `e2e` (deshabilitada) | Read :68-73 | No: se deja deshabilitada; la verificacion Playwright se hace via Histoire con comando propio | Decision comun 5; se declara en cada increment |
| `stryker-config.json` | Read | Si: nuevo `mutate` y concurrencia | Paso 1.4; `break` sigue en 0 |
| `.github/workflows/quality-gate.yml` | Read | No: se crea un workflow nuevo `visual-baseline.yml` | Paso 2.8 |
| HITO-019 (renombrado) | notas.md:6 | Si: `NButton` pasa a `NebulaButton` | Historia, capturas y entrada se nombran por archivo; HITO-019 actualiza referencias |

## Deuda tecnica (informativa, NO bloqueante)
Ver docs/TECH_DEBT.md, filas con Hito = HITO-003 (el orquestador las completa).

## Increments

### Increment 1: Umbrales de cobertura y mutacion (US-056) — cubre AC-056.1, AC-056.2, AC-056.3
- Justificacion / fuentes: US-056 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1311`; sin dependencias (:1320). Va primero porque Increments 2 a 4 exigen pruebas en happy-dom y umbrales.
- Pasos:
  - [ ] 1.1 En `packages/ui/package.json` anadir devDependency `happy-dom` (ultima estable compatible con Node 22; supuesto — verificar version en https://www.npmjs.com/package/happy-dom) y en `packages/ui/vitest.config.ts` cambiar `environment: 'jsdom'` por `'happy-dom'`, anadir `fileParallelism: true` y `coverage.reporter` con `'json'` (para el paso 1.5). Verificacion: `npm test -w @nebula/ui` pasa con las pruebas actuales; corregir las que dependan de jsdom. Fuente: `packages/ui/vitest.config.ts:9`; https://vitest.dev/config/#environment; porque: jsdom 31 exige Node >=22.22.2 y el repo usa 22.22.1 (notas.md:7)
  - [ ] 1.2 Quitar `jsdom` de `packages/ui/package.json:40` y regenerar `package-lock.json` con `npm install`. Verificacion: `grep -n jsdom packages/ui/package.json packages/ui/vitest.config.ts` sin resultados. Fuente: packages/ui/package.json:40; porque: dos entornos DOM en el repo generan resultados distintos
  - [ ] 1.3 VERIFICAR (sin cambiar) que ninguna exencion de `bossdream.json > testing.exemptions` cubre archivos `.vue`: leer bossdream.json:30-38; la exencion `presentacion-ui` ya no existe (nunca existio como tal; la politica era la de test-gen). Registrar el resultado en la nota del commit. Fuente: bossdream.json:30-38; porque: «ningun componente sin probar» (notas.md:7)
  - [ ] 1.4 En `stryker-config.json` ampliar `mutate` (lineas 4-7) con `packages/ui/src/components/**/*.vue` y `packages/ui/src/charts/**/*.vue`, anadir `"concurrency": 4` (supuesto — verificar con `nproc`) y dejar `thresholds.break` en 0 (:16). Verificacion: `npx stryker run stryker-config.json --mutate packages/ui/src/components/NButton.vue` corre y reporta puntaje. Fuente: stryker-config.json:4-16; https://stryker-mutator.io/docs/stryker-js/configuration/#concurrency-number; porque: ADR 0012 difiere el `break` hasta que la linea base lo permita
  - [ ] 1.5 Crear `scripts/check-changed-thresholds.mjs`: obtiene archivos de `packages/ui/src/**` cambiados con `git diff --name-only main...HEAD` mas sin commitear, lee `packages/ui/coverage/coverage-final.json` y falla (exit 1) si algun archivo cambiado tiene menos de 80 % de lineas, ramas, funciones o sentencias; los archivos no cambiados no se evaluan. Agregar el script `"check:changed": "node ../../scripts/check-changed-thresholds.mjs"` en packages/ui/package.json. Verificacion: con un archivo cambiado al 75 % el comando sale con codigo 1 y nombra el archivo. Fuente: docs/adr/0012-umbrales-de-calidad-y-pipeline.md (Decision Outcome); requerimientos.md:1328 (ejemplo 75 %); porque: AC-056.1 y AC-056.2 piden umbral solo sobre codigo cambiado
  - [ ] 1.6 En el mismo script, segunda fase de mutacion: ejecuta `npx stryker run stryker-config.json --mutate <archivos cambiados> --thresholds.break 60` (supuesto — verificar que la CLI de Stryker 10 acepta `--thresholds.break` y `--mutate`; si no, generar un `stryker-changed.json` temporal) y propaga el codigo de salida. Verificacion: sobre `NButton.vue` reporta puntaje >= 60 o falla. Fuente: https://stryker-mutator.io/docs/stryker-js/configuration/; porque: AC-056.1 exige 60 % de mutacion en lo cambiado
  - [ ] 1.7 Crear `scripts/baseline-report.mjs` que escribe en `docs/catalog/baseline-calidad.md` cobertura y mutacion actuales por cada componente de `packages/ui/src/index.ts` (grep de `export { default as`). Verificacion: el archivo lista 21 componentes mas 4 graficas con sus porcentajes. Fuente: `packages/ui/src/index.ts:7-33`; porque: AC-056.2/AC-056.3 necesitan una linea base medible; HITO-019 la usa como punto de partida
  - [ ] 1.8 Gherkin `tests/features/hito003-us056.feature` y steps `tests/steps/hito003-us056.steps.ts` (cucumber.js:1): escenarios @borde «archivo cambiado al 75 % de cobertura no cumple», @borde «archivo no cambiado con 13 % no bloquea», @error «mutacion 59 % falla», @happy «80 % y 60 % cumple», cada uno con `@cubre`. Fuente: plans/_TEMPLATE/example.feature; porque: etapa gherkin bloqueante
  - [ ] 1.9 Pruebas unitarias de las funciones del script (seleccion de archivos cambiados, evaluacion de umbral) en `packages/ui/tests/checkChangedThresholds.test.ts` con test-gen; si el script queda fuera de `src`, mover la logica pura a `packages/ui/src/utils/thresholds.ts` (supuesto — verificar: `utils/**` ya esta en `coverage.include`, vitest.config.ts:11). Fuente: packages/ui/vitest.config.ts:11; porque: la logica de umbral debe probarse (80/60)
  - [ ] 1.10 Prueba del piloto en happy-dom: ampliar `packages/ui/tests/NButton.test.ts` (nuevo, separado de components.test.ts:7) con `mount` de @vue/test-utils: cada variante (`filled`/`bordered`), `size` sm/md/lg, `icon` sin texto exige `label`, `loading` deshabilita, `disabled` no emite `click`. Verificacion: `npx stryker run stryker-config.json --mutate packages/ui/src/components/NButton.vue` >= 60 y cobertura >= 80 %. Fuente: packages/ui/src/components/NButton.vue:6-12; porque: demuestra que la presentacion se prueba (sin exencion)
  - [ ] 1.11 doc-check: actualizar `docs/catalog/quality-pipeline.md` con los comandos nuevos (`check:changed`, baseline) y `docs/ARCHITECTURE.md` con el entorno happy-dom. Fuente: docs/catalog/quality-pipeline.md; porque: documentacion del pipeline actualizada
- Conexiones: gherkin-gen (1.8), test-gen (1.9, 1.10), docs-rewrite (1.11)
- Pipeline del increment: build=`npm run typecheck`; theme-check; gherkin; unit=`npm test -w @nebula/ui`; bdd=`npx cucumber-js`; mutation=`npx stryker run stryker-config.json`
- Criterio de aceptacion: AC-056.1 a AC-056.3 verificables (AC-056.3 queda habilitado: existe baseline y mecanismo; su cumplimiento es de HITO-019)
- Verificacion funcional: no aplica navegador (configuracion y scripts); se ejecuta `node scripts/check-changed-thresholds.mjs` con un archivo al 75 % (falla) y otro al 85 % (pasa) y se muestra la salida.
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)

### Increment 2: Catalogo y regresion visual (US-054) — cubre AC-054.1, AC-054.2, AC-054.3
- Justificacion / fuentes: US-054 en `requerimientos.md:1267`; depende de US-066 (:1276). Alcance: infraestructura y piloto NButton.
- Pasos:
  - [ ] 2.1 VERIFICAR precondicion: supuesto — verificar: HITO-001 cerrado y checklist aprobado (AC-066.2); si `docs/catalog/checklist-validacion-componentes.md` no existe o no esta aprobado, detener. Fuente: requerimientos.md:1276; porque: dependencia declarada de US-054
  - [ ] 2.2 En `packages/ui/package.json` anadir devDependency `histoire` `1.0.0-beta.2` y `@histoire/plugin-vue` (version compatible, supuesto — verificar en https://histoire.dev/guide/vue3/getting-started.html), y `engines: { "node": ">=22.12" }` en la raiz y `vue >=3.5.26` en `peerDependencies`. Verificacion: `npx histoire --version` imprime 1.0.0-beta.2. Fuente: biblia/notas.md:8; docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: no hay version estable de Histoire
  - [ ] 2.3 Crear `packages/ui/histoire.config.ts` con `HstVue`, `setupFile: 'histoire.setup.ts'` y `theme`; crear `packages/ui/histoire.setup.ts` que importa `@nebula/tokens/css/index.css` y exponer el cambio claro/oscuro con el atributo `data-theme` y la densidad con `data-density` (supuesto — verificar el nombre real del atributo de densidad en `packages/tokens/css/tokens.css`; hoy solo `data-theme` aparece en tokens.css:76 y :162). Verificacion: `npx histoire dev` sirve en el puerto de Histoire y muestra los tokens. Fuente: packages/tokens/css/tokens.css:76,162; porque: las historias deben usar solo tokens
  - [ ] 2.4 Crear `packages/ui/src/components/NButton.story.vue` con una historia por estado: reposo, hover, presionado, foco, deshabilitado y cargando (estados de biblia entendimiento.md:105), variantes `filled`/`bordered` y `size` sm/md/lg. Verificacion: Playwright abre la URL de la historia `/story/src-components-nbutton-story-vue` y cuenta 6 estados visibles en claro y en oscuro (supuesto — verificar la URL exacta con `histoire dev`). Fuente: packages/ui/src/components/NButton.vue:6-12; biblia/entendimiento.md:105; porque: AC-054.1
  - [ ] 2.5 En `packages/ui/package.json` anadir devDependency `@playwright/test` y crear `packages/ui/playwright.config.ts` con `testDir: 'e2e'`, `workers: 4`, `fullyParallel: true`, `webServer` que levanta `npx histoire preview`, `expect.toHaveScreenshot` con `maxDiffPixelRatio` 0.01 (supuesto — calibrar). `pipeline.json` e2e sigue `enabled: false`; el script `"test:visual": "playwright test"` va en package.json. Fuente: https://playwright.dev/docs/test-snapshots; pipeline.json:68-73; porque: ADR 0013; el workflow de CI sustituye a la etapa e2e hasta tener mas componentes
  - [ ] 2.6 Crear `packages/ui/e2e/matrix.ts` que exporta `buildMatrix()` con las 12 combinaciones: tema (claro, oscuro) × densidad (comodo, compacto) × movimiento (normal, reducido), aplicando `page.emulateMedia({ reducedMotion })` y los atributos `data-theme`/`data-density`. Verificacion: `buildMatrix().length === 12`. Fuente: biblia/entendimiento.md:105 y requerimientos.md:1282; porque: AC-054.3 exige la matriz completa
  - [ ] 2.7 Crear `packages/ui/e2e/NButton.visual.spec.ts` que recorre `buildMatrix()` y llama `toHaveScreenshot` por estado de la historia 2.4. Verificacion en CI: sin referencias el job las crea; con referencia y un cambio de `box-shadow` en NButton.vue el spec falla. Fuente: https://playwright.dev/docs/test-snapshots; porque: AC-054.2
  - [ ] 2.8 Crear `.github/workflows/visual-baseline.yml` (ubuntu-latest, Node 22.x) con dos disparadores: `pull_request` corre `npx playwright test` y falla ante diferencias; `workflow_dispatch` con `update_snapshots` corre `npx playwright test --update-snapshots` y sube las referencias como artefacto; las referencias nunca se suben desde un equipo local (`.gitignore` ignora `packages/ui/e2e/**/*-snapshots/` salvo las que genere CI, supuesto — verificar la politica de commit de las referencias, pregunta abierta 4). Fuente: .github/workflows/quality-gate.yml:9-20 (patron); biblia/notas.md:8; porque: referencias solo desde CI
  - [ ] 2.9 Documentar y aplicar la compuerta de aprobacion: un cambio visual sin aprobar hace fallar el job del PR (paso 2.8) y la aprobacion es el workflow manual `update_snapshots`. Verificacion: en una rama de prueba, cambiar `--shadow-*` consumido por NButton provoca job rojo (se muestra el log). Fuente: requerimientos.md:1281; porque: AC-054.2
  - [ ] 2.10 Gherkin `tests/features/hito003-us054.feature` y steps `tests/steps/hito003-us054.steps.ts`: @borde «cambio de sombra sin aprobar falla», @borde «matriz con movimiento reducido incluida», @error «falta una combinacion de la matriz», @happy «historia con seis estados en claro y oscuro», cada uno con `@cubre`. Fuente: plans/_TEMPLATE/example.feature; porque: etapa gherkin
  - [ ] 2.11 Pruebas unitarias de `buildMatrix()` en `packages/ui/tests/matrix.test.ts` (12 combinaciones, sin duplicados, reducido y normal presentes). Si la logica vive en `e2e/`, moverla a `packages/ui/src/utils/` para entrar en cobertura (supuesto — verificar). Fuente: vitest.config.ts:11; porque: 80 %/60 % sobre codigo nuevo
  - [ ] 2.12 doc-check: crear `docs/catalog/catalogo-visual.md` con el procedimiento (como anadir una historia, como aprobar capturas) y registrar el resultado del piloto en `docs/catalog/registro-validacion/NButton.md`. Fuente: docs/catalog/ (carpeta existente); porque: documentacion viva
- Conexiones: gherkin-gen (2.10), test-gen (2.11), docs-rewrite (2.12)
- Pipeline del increment: build, theme-check, gherkin, unit, bdd; ademas `npm run test:visual -w @nebula/ui` (no es etapa de pipeline.json, se declara aqui)
- Criterio de aceptacion: AC-054.1 a AC-054.3 verificables sobre el piloto
- Verificacion funcional (Playwright sobre Histoire): (1) abrir la historia NButton en claro y verificar 6 estados visibles; (2) conmutar a oscuro y comprobar `data-theme="dark"` y los mismos 6 estados; (3) activar `prefers-reduced-motion` y comprobar que la transicion de `.btn:active` (NButton.vue:68) no anima; (4) ejecutar `npm run test:visual` y ver 12 capturas por estado.
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)

### Increment 3: Auditoria de accesibilidad (US-055) — cubre AC-055.1 a AC-055.5
- Justificacion / fuentes: US-055 en `requerimientos.md:1288`; sin dependencias (:1297). Se ejecuta sobre las historias del Increment 2.
- Pasos:
  - [ ] 3.1 Anadir devDependency `@axe-core/playwright` (supuesto — verificar, pregunta abierta 2) en `packages/ui/package.json`. Verificacion: `import AxeBuilder from '@axe-core/playwright'` compila en `e2e/`. Fuente: https://github.com/dequelabs/axe-core-npm/tree/develop/packages/playwright; porque: ADR 0010 pide WCAG 2.2 AA y no hay herramienta instalada
  - [ ] 3.2 Crear `packages/ui/e2e/a11y.ts` con `auditStory(page, storyUrl)`: `new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag22aa']).analyze()` y falla con las violaciones. Verificacion: sobre la historia NButton devuelve 0 violaciones, y sobre una historia sin `label` en boton solo-icono (fixture) devuelve la violacion `button-name`. Fuente: https://github.com/dequelabs/axe-core/blob/develop/doc/API.md#axe-core-tags; porque: AC-055.1
  - [ ] 3.3 Reglas de contraste en `packages/ui/e2e/NButton.a11y.spec.ts`: recorre la matriz del paso 2.6 en claro y oscuro y verifica `color-contrast` (texto >= 4.5:1) y, con `non-text-contrast` del tag `wcag21aa`, controles e iconos >= 3:1; ademas calcula la razon con `getComputedStyle` para el texto del piloto (supuesto — verificar que axe cubre non-text-contrast en WCAG 2.2). Verificacion: forzar `color` con contraste 4.0 en una fixture falla el spec. Fuente: requerimientos.md:1302; porque: AC-055.2
  - [ ] 3.4 Mismo spec: pruebas de foco visible (tecla Tab sobre la historia, `:focus-visible` con `outline` o sombra medible), manejo por teclado (Enter y Space activan `NButton`), etiqueta accesible en boton solo-icono (aria-label presente cuando hay `icon` sin texto, NButton.vue:11) y movimiento reducido (`emulateMedia({ reducedMotion: 'reduce' })` y `transition-duration` computada <= 0.01 ms). Verificacion: 4 pruebas verdes sobre el piloto y rojas al quitar `label`. Fuente: packages/ui/src/components/NButton.vue:11; packages/tokens/css/base.css:67 (`prefers-reduced-motion`); porque: AC-055.3
  - [ ] 3.5 Crear `docs/catalog/politica-legibilidad.md` con la regla «si un efecto visual (blur, sombra, transparencia) baja el contraste por debajo de 4.5:1 o 3:1, se reduce el efecto, no el contraste» y anadir a `e2e/NButton.a11y.spec.ts` una prueba que mide el contraste del texto con el blur de los elementos flotantes activo. Verificacion: la prueba falla si se fuerza una transparencia que baje el contraste. Fuente: requerimientos.md:1304; porque: AC-055.4
  - [ ] 3.6 Crear `docs/catalog/auditoria-lector-pantalla.md` con el guion manual (NVDA + Firefox y VoiceOver + Safari, supuesto — verificar con el usuario): pasos por componente, resultado esperado leido, y `docs/catalog/registro-validacion/` como lugar donde «El desarrollador» firma fecha y resultado antes de cada version. Fuente: requerimientos.md:1301; porque: AC-055.1 pide revision manual (puerta humana, no automatizable)
  - [ ] 3.7 Cierre de epica: anadir al `docs/catalog/baseline-calidad.md` (paso 1.7) una columna «auditoria WCAG 2.2 AA» por componente que `scripts/baseline-report.mjs` llena leyendo `registro-validacion/`; AC-055.5 queda habilitado, se cumple cuando las 138 filas esten en verde (cierre de epica). Fuente: requerimientos.md:17 y :1305; porque: AC-055.5 es condicion de cierre
  - [ ] 3.8 Gherkin `tests/features/hito003-us055.feature` y steps `tests/steps/hito003-us055.steps.ts`: @borde «contraste 4.0:1 se rechaza», @borde «icono 3:1 se acepta», @error «boton solo-icono sin etiqueta falla», @borde «reduced-motion sin transiciones», @happy «piloto sin violaciones», con `@cubre`. Fuente: plans/_TEMPLATE/example.feature; porque: gherkin
  - [ ] 3.9 Pruebas unitarias de la funcion de razon de contraste (extraida a `packages/ui/src/utils/contrast.ts` si se necesita, supuesto — verificar) en `packages/ui/tests/contrast.test.ts`: 4.5 limite, 4.49 rechaza, 3.0 aceptado para controles. Fuente: https://www.w3.org/TR/WCAG22/#contrast-minimum; porque: AC-055.2
  - [ ] 3.10 doc-check: actualizar `docs/catalog/quality-pipeline.md` con el comando `npm run test:a11y -w @nebula/ui` (anadir script `"test:a11y": "playwright test --grep @a11y"`). Fuente: docs/catalog/quality-pipeline.md; porque: documentacion
- Conexiones: gherkin-gen (3.8), test-gen (3.9), docs-rewrite (3.10)
- Pipeline del increment: build, theme-check, gherkin, unit, bdd; `npm run test:a11y -w @nebula/ui`
- Criterio de aceptacion: AC-055.1 a AC-055.4 verificables sobre el piloto; AC-055.5 habilitado
- Verificacion funcional (Playwright sobre Histoire): (1) abrir la historia NButton y ejecutar `auditStory`, 0 violaciones; (2) Tab hasta el boton y comprobar foco visible; (3) abrir la fixture sin etiqueta y ver fallar la regla `button-name`; (4) emular movimiento reducido y comprobar transicion cero.
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)

### Increment 4: Presupuesto de rendimiento (US-057) — cubre AC-057.1 a AC-057.4
- Justificacion / fuentes: US-057 en `requerimientos.md:1334`; sin dependencias (:1343); ADR 0014:21-30.
- Pasos:
  - [ ] 4.1 Crear `scripts/measure-entry-weight.mjs`: por cada entrada de `packages/ui/perf-entries.json` (mapa `{ "NButton": "src/components/NButton.vue" }`) genera un archivo temporal que importa solo ese componente, corre `vite build` en modo lib a un directorio temporal, comprime con `zlib.gzipSync` JS y CSS y escribe el peso. Verificacion: `node scripts/measure-entry-weight.mjs NButton` imprime kB de JS y CSS gzip. Fuente: docs/adr/0014*.md:21 (punto 4); porque: AC-057.1
  - [ ] 4.2 Crear `packages/ui/perf-budget.json` con `{ "base": { "js": 60, "css": 10 }, "tope": { "js": 100, "css": 15 }, "entradas": { "NButton": { "js": 60, "css": 10 } } }`; el script devuelve exit 1 si una entrada supera su presupuesto, y exit 2 si supera el tope; una entrada solo puede subir su presupuesto hasta el tope con una justificacion en el campo `motivo`. Verificacion: fixture de 61 kB falla; 100 kB con motivo pasa; 101 kB falla siempre. Fuente: requerimientos.md:1348-1349; porque: AC-057.2 y AC-057.3
  - [ ] 4.3 Crear `packages/ui/perf-heavy.json` con la lista de bibliotecas pesadas (`pdfjs-dist`, `@tiptap/*`, `@vue-flow/*`, `frappe-gantt`; notas.md:9) y en el script verificar que el bundle de `NButton` no contiene ninguno de esos nombres en `rollup output.modules` (`vite build --sourcemap` o `rollup-plugin-visualizer`, supuesto — verificar; alternativa: buscar el texto del paquete en el bundle). Verificacion: la fixture que importa estaticamente `frappe-gantt` hace fallar la prueba. Fuente: biblia/notas.md:9; docs/adr/0014*.md:24; porque: AC-057.4 (hoy esas bibliotecas no estan instaladas; la regla se vuelve util cuando HITO-016/017 las instalen)
  - [ ] 4.4 Crear `packages/ui/e2e/NButton.perf.spec.ts` (`@perf`, marcado serial con `test.describe.configure({ mode: 'serial' })`): mide 60 fps con `requestAnimationFrame` durante 2 s del `:active` y de una transicion de tema en la historia NButton; falla bajo 55 fps (supuesto — pregunta abierta 6). Verificacion: el spec imprime los fps medios. Fuente: docs/adr/0014*.md:25 (60 fps en gama media); porque: AC-057 «60 fps como referencia»
  - [ ] 4.5 Crear `packages/ui/vite.perf.config.ts` (config separada de `packages/ui/vite.config.ts`, que mantiene la entrada unica `src/index.ts`) que declara `external: ['vue']` y se usa solo por el script 4.1. Verificacion: `npm run build:lib` sigue produciendo `dist/nebula-ui.js` y `dist/style.css` sin cambios. Fuente: packages/ui/vite.config.ts:9-11; porque: AC-057.1 sin alterar la salida publicada (la entrada por componente real se decide en HITO-020 si procede)
  - [ ] 4.6 Gherkin `tests/features/hito003-us057.feature` y steps: @borde «60 kB JS exactos pasa», @borde «61 kB falla», @borde «101 kB falla aun con motivo», @error «importar NButton arrastra una biblioteca pesada», @happy «NButton dentro del presupuesto», con `@cubre`. Fuente: plans/_TEMPLATE/example.feature; porque: gherkin
  - [ ] 4.7 Pruebas unitarias de la funcion `evaluarPresupuesto(peso, presupuesto)` (extraida a `packages/ui/src/utils/budget.ts`, supuesto — verificar que cabe en el paquete publicado; si no, mantener en `scripts/` y excluir de la cobertura con justificacion) en `packages/ui/tests/budget.test.ts`. Fuente: requerimientos.md:1348-1349; porque: 80 %/60 % sobre codigo nuevo
  - [ ] 4.8 doc-check: documentar en `docs/catalog/quality-pipeline.md` el comando `npm run perf -w @nebula/ui` (anadir script `"perf": "node ../../scripts/measure-entry-weight.mjs"`). Fuente: docs/catalog/quality-pipeline.md; porque: documentacion
- Conexiones: gherkin-gen (4.6), test-gen (4.7), docs-rewrite (4.8)
- Pipeline del increment: build, theme-check, gherkin, unit, bdd, mutation; `npm run perf -w @nebula/ui`
- Criterio de aceptacion: AC-057.1 a AC-057.4 verificables sobre NButton
- Verificacion funcional (Playwright sobre Histoire): (1) abrir la historia NButton y medir fps de la transicion `:active`; (2) conmutar tema y medir fps; (3) `npm run perf` imprime el peso de NButton dentro del presupuesto; (4) la fixture con biblioteca pesada falla.
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)

### Increment 5 (ultimo): QA Increment - cubre AC-054.1 a AC-057.4
- Justificacion / fuentes: ultimo increment obligatorio de `/bossdream-plan`; QA profundo en `bossdream.json > qa.mode` = costoso (bossdream.json:qa).
- Pasos:
  - [ ] 5.1 Ejecutar la skill `bossdream-core:qa-increment`: inventario de pruebas, QA Manager, `bossdream-core:qa-run` en modo costoso (recorre los casos obligatorios uno por uno), Test Critic y re-verificacion. Casos reales del hito: scripts de umbral (1.5, 1.6), `buildMatrix` (2.6), helper de contraste (3.9), `evaluarPresupuesto` (4.7), prueba de NButton (1.10), visuales (2.7), a11y (3.3-3.4), peso (4.1) y fps (4.4). Fuente: skills bossdream-core:qa-increment y bossdream-core:qa-run; porque: cierre de calidad del hito
  - [ ] 5.2 PRUEBAS SIMULTANEAS OBLIGATORIAS: el Test Inventory marca por caso si es paralelizable (sin estado compartido ni orden). Se ejecutan en simultaneo, dentro de cada ejecutor, todas las paralelizables: Vitest (`fileParallelism`, paso 1.1), Playwright (`workers: 4`, capturas y accesibilidad en la misma tanda, paso 2.5) y Stryker (`concurrency`, paso 1.4). `qa-run` en modo costoso sigue recorriendo los casos obligatorios uno por uno y ninguno se omite. Se serializa con motivo escrito: medicion de peso (comparte el directorio temporal de build, 4.1) y medicion de fps (la CPU compartida falsea el resultado, 4.4). Fuente: instruccion del usuario en `/bossdream-plan`; porque: se esta probando la capacidad de multitesting simultaneo
  - [ ] 5.3 El Reporte de Desarrollo incluye la tabla «paralelo / serial / motivo» con tiempos de cada tanda (Vitest, Playwright, Stryker, peso, fps). Fuente: misma instruccion; porque: es la evidencia de que el multitesting funciono
  - [ ] 5.4 Skill `bossdream-core:flow-test-gen` para el flujo multi-herramienta «cambio visual → falla captura → aprobacion con workflow → captura actualizada → pipeline verde» y «presupuesto superado → ampliacion con motivo → tope». Fuente: skill bossdream-core:flow-test-gen; porque: el hito tiene flujos multi-componente (Histoire, Playwright, CI)
- Conexiones: `bossdream-core:qa-increment`, `bossdream-core:qa-run`, `bossdream-qa-planner`, `bossdream-qa-auditor`, `bossdream-core:flow-test-gen`
- Pipeline del increment: `test-checks` en verde con veredicto `QA VERDICT: ACCEPTED`
- Criterio de aceptacion: veredicto ACCEPTED sin razones abiertas y reporte con la tabla paralelo/serial; ninguna prueba paralelizable corrida en serie sin justificacion
- Verificacion funcional: la ejecuta `qa-run` (Playwright sobre las historias; sin base de datos)
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)
