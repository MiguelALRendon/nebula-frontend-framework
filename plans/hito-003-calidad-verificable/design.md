# Design — HITO-003 Calidad verificable

> Diseno del hito. Modulo: nuevo `calidad-verificable`. Cubre FEAT-014.

## Contexto

Infraestructura de calidad que todo hito posterior consume. No hay componentes nuevos; el unico componente que se toca es el piloto `NButton` (nombre actual, `packages/ui/src/index.ts:7`; se renombra en HITO-019). Estado verificado del repo: `packages/ui/vitest.config.ts:9` usa `environment: 'jsdom'`; `packages/ui/package.json` declara `jsdom ^31.0.1` y no hay happy-dom, Histoire, `@playwright/test` ni axe instalados; `stryker-config.json` solo muta `stores` y `utils`; `pipeline.json` tiene `e2e` con `enabled: false`; el workflow `.github/workflows/quality-gate.yml` solo corre typecheck y `npm test`; el repo usa Node 22.22.1.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR / fuente |
|---|---|---|---|
| Catalogo y regresion visual | Histoire 1.0.0-beta.2 (autorizada por el usuario) mas capturas con Playwright | Storybook (ADR 0013); solo la demo (no detecta cambios de sombra o radio) | ADR 0013; biblia/notas.md |
| Referencias de capturas | Navegador real, generadas solo en CI (Linux de GitHub) | Contenedor fijo (descartado por el usuario); referencias locales (dependen del SO). Nota: ADR 0013 dice «entorno fijo en CI» y «las capturas se versionan»; las notas del usuario mandan y se propone enmendar el ADR | notas.md; ADR 0013 |
| Entorno de pruebas de componentes | happy-dom con @vue/test-utils | jsdom 31 (exige Node >=22.22.2; el repo usa 22.22.1); modo navegador de Vitest (Stryker no lo soporta) | ADR 0012; notas.md |
| «Codigo nuevo o modificado» | Script `scripts/check-changed-thresholds.mjs`: archivos cambiados contra `main` (git diff), cobertura por archivo desde `coverage-summary.json` de Vitest, mutacion por archivo desde el reporte JSON de Stryker con una config temporal | Umbral global (bloquearia con 13 %/17 %); `break` de Stryker activo (ADR 0012 lo difiere; ademas la CLI 10.1.1 no expone thresholds) | ADR 0012; stryker-config.json |
| Activacion del `break` de Stryker | Queda en 0 en el archivo; el umbral de 60 % se aplica solo al conjunto cambiado | Activarlo ya | ADR 0012 |
| Auditoria automatica de a11y | `@axe-core/playwright` sobre las historias de Histoire, mas medicion propia de contraste (axe no tiene regla de contraste no textual y deja `incomplete` los degradados) | Lighthouse (mide paginas, no componentes); pa11y | https://github.com/dequelabs/axe-core/blob/develop/doc/API.md |
| Logica de las compuertas | Pura en `packages/ui/src/utils/quality/*.ts` (entra en cobertura y mutacion); los `.mjs` de `scripts/` la importan con extension `.ts` tras `register()` de `tsx/esm/api` (el Node instalado no trae soporte TypeScript) | Logica dentro de `scripts/` (quedaria sin umbral) | ensayo en copia 2026-12-04; vitest.config.ts:11 |
| Medicion de peso | Script propio con `vite build` por entrada y gzip de Node (`zlib`) | bundlesize/size-limit: dependencia nueva sin necesidad | ADR 0014:21-24 (reglas de peso y carga diferida) |
| Mutacion de componentes | Stryker vitest-runner 10.1.1 (ya en package.json) ampliando `mutate` a `src/components/**/*.vue` | Modo navegador | ADR 0012 |

## Requisitos comunes por componente

Este hito no entrega componentes; la tabla cubre el piloto `NButton` y fija el contrato que usan los hitos siguientes.

| Componente | US-051 densidad | US-052 textos | US-053 cifras/estados | US-054 catalogo | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NButton (piloto) | aplica: se captura en comodo y compacto (la regla de densidad la implementa HITO-002) | aplica: `label` accesible; el texto propio lo pasa quien consume | no aplica: no muestra cifras ni estados de negocio | aplica: historia y matriz | aplica: auditoria axe y revision manual | aplica: entrada `NButton` | aplica: usa NIcon | no aplica: no formatea fecha ni numero |
| Infraestructura (scripts, config) | no aplica: sin UI | no aplica | no aplica | no aplica | no aplica | no aplica | no aplica | no aplica |

## Lineamientos

- Estilos solo con variables de `@nebulafrw/tokens`; las historias de Histoire no definen colores propios (solo los tokens). Aplica unicamente a los archivos de UI (historia, piloto); no a scripts ni config.
- Sin comentarios en el codigo (regla `.claude/rules/comentarios.md`).
- Tactil 24 px: fuente biblia US-051 AC-051.2 (requerimientos.md:1212; AC-051.4 en :1214 dice que 44 px no se exige) y biblia/notas.md; el ADR 0004 solo para el mecanismo `--density`: «superado en 44 px; lo reemplaza el ADR 0019 de HITO-001».
- Las rutas de gobierno son `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md`; el resultado de validar el piloto se registra en `docs/catalog/registro-validacion/NButton.md`.

## Contratos que exporta este hito

- Estilos en `.vue`: `scripts/check-vue-styles.mjs --base <ref>` (`--base` por defecto `HEAD`; al cerrar un hito ya commiteado por partes, pasar el commit de cierre anterior) y etapa `theme-check-vue` de `pipeline.json` (paso 1.13); los demas planes pueden usarla en lugar de un grep propio.

Fuente unica para los hitos 004-020. Todos los comandos se corren desde la raiz con `-w @nebulafrw/ui`.

Rutas:

| Artefacto | Ruta |
|---|---|
| Historia | junto al componente: `packages/ui/src/components/<Nombre>.story.vue` (graficas: `packages/ui/src/charts/<Nombre>.story.vue`). No existe `src/stories/` |
| Spec visual | `packages/ui/e2e/<Nombre>.visual.spec.ts`, titulos con `@visual`. No existe `tests/visual/` |
| Spec a11y / fps / navegadores | `packages/ui/e2e/<Nombre>.a11y.spec.ts` (`@a11y`), `.perf.spec.ts` (`@fps`), `.browsers.spec.ts` (`@browsers`); otras medidas en navegador (densidad): `<Nombre>.<tema>.spec.ts` en `e2e/` |
| Fixtures | `packages/ui/e2e/fixtures/` |
| Matriz | `packages/ui/e2e/matrix.ts`: `buildMatrix(): Combo[]` (8 = `theme` light/dark × `density` comfortable/compact × `motion` normal/reduce; cada `Combo` tiene `id`) y `applyCombo(page, combo)` |
| Auditoria | `packages/ui/e2e/a11y.ts`: `auditStory(page, storyUrl, combo?)` y `measureContrast(page, locator, 'texto' \| 'icono' \| 'foco')`. No existe regla axe `non-text-contrast` |
| Logica pura | `packages/ui/src/utils/quality/{thresholds,matrix,contrast,budget}.ts` |
| Capturas de referencia | `packages/ui/e2e/__screenshots__/` (solo CI, versionadas); `packages/ui/e2e/.local-screenshots/` (locales, ignoradas) |
| Peso | `scripts/measure-entry-weight.mjs`, `packages/ui/vite.perf.config.ts`, `packages/ui/perf-entries.json`, `perf-budget.json`, `perf-heavy.json` |
| Workflow | `.github/workflows/visual-baseline.yml` |
| Registro | `docs/catalog/registro-validacion/<Componente>.md`, linea `Auditoria WCAG 2.2 AA: pendiente\|pasada (fecha)` |

Scripts de `packages/ui/package.json`:

| Script | Que corre |
|---|---|
| `test` | `vitest run --coverage` |
| `check:changed` | umbral 80/60 sobre archivos cambiados; `-- --base <ref>` (defecto `main`) |
| `baseline` | `node ../../scripts/baseline-report.mjs` |
| `story:dev` / `story:build` / `story:preview` | `histoire dev` / `build` / `preview` (puerto 6006) |
| `test:visual` | `playwright test --project=chromium --grep @visual` |
| `test:a11y` | `playwright test --project=chromium --grep @a11y` |
| `test:browsers` | `playwright test --grep @browsers` (chromium, firefox, webkit) |
| `test:fps` | `playwright test --project=chromium --grep @fps --workers=1` |
| `perf` | `node ../../scripts/measure-entry-weight.mjs`; `-- <Nombre> ...` limita las entradas |

Mutacion: `--mutate` por CLI usa `vitest.related`; si ningun test importa los archivos pasados, Stryker sale con 1. `plugins`/`ignorers` (`tests/support/stryker-vue-macros.mjs`) se conservan en toda edicion de `stryker-config.json`.

Histoire: `setupFile: { browser: 'histoire.setup.ts' }`; los `*.story.vue` de `packages/ui/e2e/fixtures/` tambien entran al catalogo (asi se prueban las fixtures).

URL: base `http://localhost:6006`. La historia declara `<Story id="<nombre en minusculas>">` (p. ej. `nbutton`, `nebulatable`) y cada `<Variant id="<storyId>-<estado>">`. Para pruebas: `/__sandbox.html?storyId=<storyId>&variantId=<variantId>` sobre `story:build` + `story:preview` (lo levanta `webServer` de Playwright). El contenido de cada variante va dentro de `data-testid="story-root"`. La ruta `/story/<id>` es la interfaz del catalogo, no el destino de las pruebas.

Peso: `perf-entries.json` = `{ "<Nombre>": "<ruta .vue o .ts relativa a packages/ui>" }`. `perf-budget.json` = `{ "base": {"js":60,"css":10}, "tope": {"js":100,"css":15}, "entradas": { "<Nombre>": {"js":n,"css":n,"motivo":"..."} } }`; una entrada ausente usa la base; kB = 1000 bytes gzip; exit 1 supera limite o falta motivo, exit 2 supera tope. Chunks de `import()` se reportan aparte y no tienen presupuesto en este hito.

Entradas multiples publicadas (`packages/ui/vite.config.ts`): no las crea este hito. Las crea HITO-016; HITO-017, 018 y 020 solo agregan la suya.

## Preguntas abiertas para el usuario

1. Piloto: ¿es aceptable `NButton` como unico componente con historia, matriz y auditoria en este hito? (supuesto del planner; el resto se hace por hito y en HITO-019).
2. Herramienta de auditoria: ¿se aprueba `@axe-core/playwright` como dependencia nueva? (ADR 0013 pide plan antes de instalar `histoire` y `@playwright/test`; axe no tiene ADR). supuesto — verificar.
3. ¿Se enmienda el ADR 0013 («entorno fijo», «versionadas») para reflejar la decision de referencias solo en CI? Propuesta: el orquestador abre la enmienda; este plan no toca docs/adr.
4. Ruta de aprobacion de capturas: ¿actualizar referencias mediante workflow manual (`workflow_dispatch`) o mediante comentario en PR? Supuesto del plan: `workflow_dispatch`.
5. Lista de «bibliotecas pesadas» para AC-057.4: se toma de biblia/notas.md (pdfjs-dist, Tiptap, @vue-flow/core, frappe-gantt); ¿falta alguna?
6. Presupuesto de fluidez (60 fps, AC-057): la biblia no define el metodo de medicion; supuesto: 60 fps medidos con `requestAnimationFrame` en Playwright durante la animacion del piloto, con tolerancia de 55 fps por variacion de CI. Confirmar.
7. supuesto — verificar: no hay remoto de GitHub (diferido a HITO-020), asi que ni `visual-baseline.yml` ni las referencias de CI pueden ejecutarse en este hito; AC-054.2 se demuestra con referencias locales ignoradas. Recomendacion: crear el remoto (sin publicar en npm) antes de HITO-004 y generar ahi las primeras referencias; si no, los hitos de componentes cierran con referencias pendientes.
8. supuesto — verificar: «codigo modificado» se evalua por archivo completo, asi que tocar una linea de un componente antiguo exige 80/60 en todo el archivo; ademas, contra `main` entran los cambios de HITO-001/002 en la rama compartida. Recomendacion: aceptarlo y usar `--base <commit de cierre del hito anterior>` al cerrar cada hito, dejando `main` para el PR.
9. supuesto — verificar: Edge se da por cubierto con el motor Chromium y Safari con WebKit de Playwright. Recomendacion: aceptarlo.
10. supuesto — verificar: pares lector/navegador NVDA + Firefox y VoiceOver + Safari. Recomendacion: aceptar el par disponible para el usuario y registrar cual se uso.
11. supuesto — verificar: WCAG 1.4.11 no exige contraste del borde decorativo de un boton con texto; se mide icono y anillo de foco. Si «controles >= 3:1» (AC-055.2) incluye el contorno neumorfico, hay conflicto con DESIGN.md. Recomendacion: medir solo lo necesario para identificar el control y prevalece la legibilidad (AC-055.4).
12. supuesto — verificar: `npm audit` tras instalar Histoire 1.0.0-beta.2 reporta hallazgos altos y criticos en su arbol (`histoire`, `cross-spawn`, `tar`, `zod`, `@modelcontextprotocol/server`). Recomendacion: aceptarlo por ser solo dependencia de desarrollo, sin `audit fix --force`, y revisarlo antes de HITO-020.
13. La matriz webkit (2.13) necesita librerias del sistema que solo la persona puede instalar con `sudo` (paso 2.5).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest (`fileParallelism`), Playwright (`workers`: accesibilidad y regresion visual en la misma tanda) y Stryker (`concurrency`). Se serializa con motivo escrito: la medicion de peso (builds de Vite que compiten por CPU y memoria) y la medicion de 60 fps (compite por CPU con otros workers y falsea el resultado). El reporte declara paralelo / serial / motivo con tiempos.
