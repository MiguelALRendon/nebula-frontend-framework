# Plan — HITO-019 Actualización de los 26 existentes

> Producto de `/bossdream-plan`, reescrito tras revision adversarial 2026-12-02. Referencia: `spec.md` (QUE), `design.md` (diseno, tabla de 25 renombres y tabla de requisitos por componente).

## Rama
- Rama de origen: main · rama actual y de trabajo: feature/sistema-diseno-nebula
- Decision: main es intocable y no existe `dev`; el usuario eligio una sola rama de trabajo compartida por los 20 hitos.

## Commitear al finalizar
- Commitear al finalizar: si
- Al cerrar el hito con todo en verde se commitea en feature/sistema-diseno-nebula, sin push (decision del usuario: dejar rastro por hito)

## Modulo
- tipo: existente
- nombre: packages/ui (y `apps/demo/src` solo para importaciones)

## Razon de ser

Llevar los 26 existentes a la definicion de terminado completa: prefijo Nebula, densidad, cifras tabulares, sub-estados, textos traducibles, pruebas al 80 %/60 % y documentacion en el catalogo.

## Decisiones del usuario aplicables a este plan

- Renombrado de los 26 al prefijo Nebula obligatorio y sin alias (`biblia/notas.md:6`).
- Pruebas: ningun componente sin probar; sin exencion de presentacion/UI; 80 % cobertura y 60 % mutacion; qa.mode = costoso; happy-dom con @vue/test-utils (`biblia/notas.md:7`).
- Capturas: Playwright en navegador real, referencias solo desde CI. Iconos: @lucide/vue. Histoire 1.0.0-beta.2.
- 24 px tactil: fuente biblia US-051 AC-051.2 (`requerimientos.md:1198-1215`; AC-051.4: 44 px no se exige) y `notas.md`; el ADR 0004 se cita solo para el mecanismo `--density` y esta superado en 44 px; lo reemplaza el ADR 0019 de HITO-001. Cuatro tonos: biblia + `notas.md`; ADR 0006 superado por ADR 0019.

## Justificacion

Orden por dependencias: HITO-001 (checklist, sub-estados), HITO-002 (densidad, diccionario, cifras/estados, iconos, formato regional), HITO-003 (infraestructura de pruebas, catalogo) y HITO-004 a HITO-018 deben estar cerrados. Alternativas de agrupamiento: `bossdream_projects/sistema-diseno-nebula/.bossdream-project/hitos.json`.

## Pruebas simultaneas (directiva del usuario)

En el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso`, `qa-run` recorre los casos obligatorios uno por uno; el paralelismo se exige dentro de cada ejecutor (Vitest con archivos en paralelo, Playwright con varios workers, Stryker con concurrencia). Lo que comparte estado se serializa con motivo escrito. El Reporte de Desarrollo declara que corrio en paralelo, que en serie y por que, con tiempos.

## Flujo (que / por que)

Cuatro increments: renombrado (base de AC-048.1 y red para el resto), densidad/cifras/estados (US-048), textos/pruebas/documentacion (US-049) y QA Increment. Se separa el renombrado porque es mecanico, de alto riesgo de rotura y debe verificarse con pruebas de humo antes de tocar estilos.

## Clasificacion

tipo: add-to-flow   ·   complejidad: large

## Investigacion (research-log)
| Pregunta | Tool/agente | Hallazgo | Como informo el plan |
|---|---|---|---|
| Cuantos y cuales son los existentes | Grep `export { default as` en `packages/ui/src/index.ts` | 22 componentes (NebulaProvider ya con prefijo) y 4 graficas | Tabla de 25 renombres en design.md |
| Quien importa los nombres actuales | Grep `\b(NButton|NIcon|...)\b` en `apps/demo/src`, `packages/ui/src`, `packages/ui/tests` | Mas de 500 usos; `tests/components.test.ts:3-5` importa NButton, NAvatar, NField; demo con 16 vistas/componentes | Pasos 1.28 a 1.31 |
| Estado de las pruebas | Read `packages/ui/vitest.config.ts` y `ls packages/ui/tests` | `environment: 'jsdom'` en `:9`; 2 archivos de prueba; Stryker solo stores/utils (`stryker-config.json:4-7`) | Precondiciones y pasos 3.20-3.22 |
| Que dice ADR 0009 | Read `docs/adr/0009-api-publica-y-versionado-semantico.md:16,21,31` | Nombres = API publica; deprecar antes de eliminar; sin prefijo | ADR 0021 (paso 1.1) |
| Textos fijos reales | Grep de cadenas es-MX en components/charts | 14 componentes con texto fijo; `es-MX` en `NDatePicker.vue:21-22` | Pasos 3.1 a 3.14 |
| Estados no mapeables a cuatro tonos | Read `NBadge.vue:5`, `NProgress.vue:2`, `Sparkline.vue:3` | 'neutral', 'primary', 'up'/'down' | Pasos 2.x y preguntas abiertas 2 y 3 |

## Impacto cross-flow
| Flujo afectado | Verificado con | ¿Choca? | Mitigacion |
|---|---|---|---|
| apps/demo (importa NButton, NCard, NIcon...) | grep de nombres en `apps/demo/src` | Si | Pasos 1.30 y 1.31a en el mismo increment |
| Historias, specs, peso, pruebas, steps y registros de HITO-002/003 a 018 | contratos de HITO-003 | Si: llevan el nombre viejo | Paso 1.28a |
| Componentes de HITO-004 a HITO-018 | grep en `packages/ui/src/components` tras sus cierres | Si: importan `./NButton.vue`, `./NCheckbox.vue`, etc. | Paso 1.29 |
| ADR 0009 (deprecacion) | Read ADR 0009 | Si | ADR 0021 |
| `docs/catalog/ui-components.md`, `packages/ui/README.md`, `docs/ARCHITECTURE.md` | grep de `NButton` | Si: nombran los N* | Paso 1.32 |
| HITO-013 (NModal -> NebulaDialog) | design.md | No: solo renombra | Pregunta abierta 6 |
| HITO-020 (publicacion) | hitos.json | Si: publica los nombres nuevos | Debe correr despues |

## Deuda tecnica (docs/TECH_DEBT.md, filas cuya columna Hito incluye HITO-019)
| ID | Decision |
|---|---|
| TD-01 (i18n, 25 cadenas) | Se paga en este plan: pasos 3.1 a 3.14 |
| TD-02 (pruebas 3 de 21) | Se paga: pasos 1.2 (humo previo) y 3.15 a 3.22 |
| TD-04 (tres convenciones de nombre) | Se paga: increment 1 |
| TD-05 (valores magicos, sin --density) | Se paga la parte de componentes existentes: pasos 2.1 a 2.26; el token lo crea HITO-002 |
| TD-06 (ProjectsView acoplada) | No se paga: la paga HITO-007/011; aqui solo cambian importaciones y estilos (1.30, 1.31a) |
| TD-07 (carcasa de la demo) | No se paga: la pagan HITO-009/010/011 |
| TD-09 (posicion y cierre divergentes) | Parcial: NSelect y NDatePicker (2.12a, 2.13a), supuesto — verificar |
| TD-10 (bloque label/control duplicado) | Parcial: `aria-describedby` en 2.13b; la unificacion del bloque se rechaza (design.md, pendientes heredados) |
| TD-11 (breakpoints y constantes) | Parcial: breakpoints en 2.20a y graficas en 2.22a; `toasts.ts` ya lo paga HITO-012 |
| TD-12 (defectos latentes) | Parcial: `|| true` en 2.17 y `WeakMap` de `ctx`/`tooltip` en 1.31b; el resto de la fila queda abierto |
| TD-14 (iconos) | No se paga: la pagan HITO-001/002/020; aqui solo `NebulaIcon` conserva su API |
| TD-15 (estilos quemados) | Se paga en 1.31a (todo `.vue` que el hito toca) y en las graficas (2.23 a 2.25) |
| TD-16 (graficas sin guardas) | Se paga: paso 2.22a (HITO-014 la deja a este hito) |
| TD-19 (`any` en API publica) | Se paga la parte de la libreria: paso 1.31b (HITO-020 la deja a este hito) |
| TD-20 (accesibilidad inconsistente) | Se paga en el paso 3.18 (axe sobre los 26, con correccion) |
| TD-22 (NModal complejo) | No se paga: HITO-013 no separa NModal y ningun AC lo pide; queda abierta (supuesto — verificar) |
| TD-23 (NObjectPicker) | No se paga: cambio de comportamiento sin AC; queda abierta |
| TD-24 (duplicacion en demo) | Se paga: paso 3.14a (supuesto — verificar) |
| TD-30 (comentarios prohibidos, lineas largas) | Se paga la parte de comentarios en 1.4, 1.6, 1.20, 2.22 y 1.31a; Prettier no se activa (supuesto — verificar) |

## Increments

### Increment 1: Renombrado de los 25 existentes al prefijo Nebula (base de US-048 / AC-048.1) — cubre spec AC-048.1
- Justificacion / fuentes: AC-048.1 (`requerimientos.md:1149`) nombra `NebulaAreaChart`, `NebulaBarChart`, `NebulaDonutChart`, `NebulaSparkline`; decision del usuario `biblia/notas.md:6`. Se entrega primero para que el resto del hito use los nombres definitivos.
- Dependencias: HITO-001 a HITO-018 cerrados (detener si no).
- Pasos:
  - [ ] 1.0 Verificar precondiciones: `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md` existen y el checklist esta aprobado (AC-066.2); `grep -n happy-dom packages/ui/vitest.config.ts`; `grep -n "tsx\|vue-sfc" cucumber.js`; `ls packages/ui/e2e/matrix.ts packages/ui/e2e/a11y.ts scripts/check-vue-styles.mjs packages/ui/perf-entries.json packages/ui/src/utils/useFloating.ts packages/ui/src/utils/useDismiss.ts packages/ui/src/utils/chartScale.ts packages/ui/src/utils/chartPalette.ts packages/ui/src/components/NebulaStat.vue packages/ui/src/components/NebulaKbd.vue packages/ui/src/components/NebulaHotkeysHelp.vue`; `npm test -w @nebula/ui` y `npx cucumber-js` pasan; anotar `git rev-parse HEAD` como `<base>`. Si algo falla, detener — fuente: spec.md Dependencias; porque: el hito consume lo que entregan los hitos previos
  - [ ] 1.1 Redactar `docs/adr/0021-renombrado-prefijo-nebula-sin-alias.md` con la plantilla `docs/adr/0000-template.md`, status proposed hasta aprobacion del usuario: decision de renombrar sin alias, y como se resuelve la regla de deprecacion de ADR 0009 (`docs/adr/0009-api-publica-y-versionado-semantico.md:31`) para un paquete sin publicar (la primera version publica ya nace con los nombres Nebula) — fuente: `biblia/notas.md:6`, ADR 0009:16,21,31; porque: renombrar sin alias contradice «deprecar antes de eliminar» y debe quedar decidido por escrito (adr-new no es invocable por el modelo)
  - [ ] 1.2 Crear `packages/ui/tests/renombrado-humo.test.ts` que monta cada uno de los 25 existentes con props minimas (por nombre actual) y verifica que renderiza sin lanzar; verificacion: `npm test -w @nebula/ui -- tests/renombrado-humo.test.ts` en verde antes del primer renombrado — fuente: TD-02 y TD-04 (`docs/TECH_DEBT.md`), ejemplo de montaje en `packages/ui/tests/components.test.ts:7-15`; porque: red de seguridad antes del renombrado (el archivo se actualiza a los nombres nuevos en el paso 1.28)
  - [ ] 1.3 Grep de colision: `grep -rn "Nebula\(Button\|Icon\|Loader\|Badge\|Avatar\|AvatarStack\|Progress\|Skeleton\|Card\|Field\|Select\|DatePicker\|ObjectPicker\|Switch\|Checkbox\|Segmented\|Modal\|FloatingBar\|GlassMenu\|ToastHost\|TooltipHost\|AreaChart\|BarChart\|DonutChart\|Sparkline\)\b" packages/ui/src`; no se espera ningun archivo destino (HITO-014 no crea NebulaBarChart); si alguno existe, detener y reconciliar — fuente: design.md de HITO-014; porque: evitar sobrescribir un componente
  - [ ] 1.4 Renombrar NButton: `git mv packages/ui/src/components/NButton.vue packages/ui/src/components/NebulaButton.vue`, ajustar `name`/importaciones internas, quitar el comentario de `NButton.vue:12` (TD-30) — serena rename_symbol · bossdream-coder · fuente: design.md fila 1; porque: AC-048.1 y decision del usuario
  - [ ] 1.5 Renombrar NIcon a NebulaIcon (`components/NIcon.vue` -> `components/NebulaIcon.vue`), conservando `name`, `size`, `stroke`, `filled` — fuente: design.md fila 2, `NIcon.vue` usado en `NBadge.vue:11`; porque: mismo criterio
  - [ ] 1.6 Renombrar NLoader a NebulaLoader (`NLoader.vue` -> `NebulaLoader.vue`), quitar comentarios de `NLoader.vue:2-3` — fuente: TD-30, design.md fila 3; porque: mismo criterio y regla de comentarios
  - [ ] 1.7 Renombrar NBadge a NebulaBadge (`NBadge.vue` -> `NebulaBadge.vue`) — fuente: design.md fila 4; porque: mismo criterio
  - [ ] 1.8 Renombrar NAvatar a NebulaAvatar (`NAvatar.vue` -> `NebulaAvatar.vue`) y actualizar la importacion de `NAvatarStack.vue:2` — fuente: design.md fila 5; porque: mismo criterio
  - [ ] 1.9 Renombrar NAvatarStack a NebulaAvatarStack (`NAvatarStack.vue` -> `NebulaAvatarStack.vue`); la demo tiene sus propios `UserAvatar.vue` y `UserAvatarStack.vue` (`apps/demo/src/components/`), que no se renombran pero si actualizan su importacion — fuente: design.md fila 6; porque: mismo criterio
  - [ ] 1.10 Renombrar NProgress a NebulaProgress (`NProgress.vue` -> `NebulaProgress.vue`) — fuente: design.md fila 7; porque: mismo criterio
  - [ ] 1.11 Renombrar NSkeleton a NebulaSkeleton (`NSkeleton.vue` -> `NebulaSkeleton.vue`) — fuente: design.md fila 8; porque: mismo criterio
  - [ ] 1.12 Renombrar NCard a NebulaCard (`NCard.vue` -> `NebulaCard.vue`) — fuente: design.md fila 9; porque: mismo criterio
  - [ ] 1.13 Renombrar NField a NebulaField (`NField.vue` -> `NebulaField.vue`); coexiste con NebulaFormField de HITO-006; se conservan las props `id`, `describedBy` e `invalid` que HITO-006 anade a NField, NSelect y NDatePicker (valido para 1.13 a 1.15, con sus pruebas en verde) — fuente: design.md fila 10, design.md de HITO-006; porque: evitar fusionar APIs en un renombrado
  - [ ] 1.14 Renombrar NSelect a NebulaSelect (`NSelect.vue` -> `NebulaSelect.vue`) y el tipo `Opt` exportado como `SelectOption` (`index.ts:49`) sigue con ese alias — fuente: design.md fila 11; porque: mismo criterio
  - [ ] 1.15 Renombrar NDatePicker a NebulaDatePicker (`NDatePicker.vue` -> `NebulaDatePicker.vue`) — fuente: design.md fila 12; porque: mismo criterio
  - [ ] 1.16 Renombrar NObjectPicker a NebulaObjectPicker (`NObjectPicker.vue` -> `NebulaObjectPicker.vue`), manteniendo el tipo `PickItem` (`index.ts:50`) — fuente: design.md fila 13; porque: mismo criterio
  - [ ] 1.17 Renombrar NSwitch a NebulaSwitch (`NSwitch.vue` -> `NebulaSwitch.vue`) — fuente: design.md fila 14; porque: mismo criterio
  - [ ] 1.18 Renombrar NCheckbox a NebulaCheckbox (`NCheckbox.vue` -> `NebulaCheckbox.vue`) y actualizar `NebulaCheckboxGroup` de HITO-004 si lo importa (plan de HITO-004) — fuente: design.md fila 15; porque: mismo criterio
  - [ ] 1.19 Renombrar NSegmented a NebulaSegmented (`NSegmented.vue` -> `NebulaSegmented.vue`) — fuente: design.md fila 16; porque: mismo criterio
  - [ ] 1.20 Renombrar NModal a NebulaModal (`NModal.vue` -> `NebulaModal.vue`), quitar comentarios de `NModal.vue:6,35` (TD-30); la separacion en NebulaDialog es de HITO-013 — fuente: design.md fila 17, TD-22; porque: solo renombrar
  - [ ] 1.21 Renombrar FloatingBar a NebulaFloatingBar (`FloatingBar.vue` -> `NebulaFloatingBar.vue`) — fuente: design.md fila 18; porque: mismo criterio
  - [ ] 1.22 Renombrar GlassMenu a NebulaGlassMenu (`GlassMenu.vue` -> `NebulaGlassMenu.vue`) — fuente: design.md fila 19; porque: mismo criterio
  - [ ] 1.23 Renombrar ToastHost a NebulaToastHost (`ToastHost.vue` -> `NebulaToastHost.vue`) — fuente: design.md fila 20; porque: mismo criterio
  - [ ] 1.24 Renombrar TooltipHost a NebulaTooltipHost (`TooltipHost.vue` -> `NebulaTooltipHost.vue`) — fuente: design.md fila 21; porque: mismo criterio
  - [ ] 1.25 Renombrar AreaChart y BarChart a NebulaAreaChart y NebulaBarChart (`charts/AreaChart.vue` -> `charts/NebulaAreaChart.vue`, `charts/BarChart.vue` -> `charts/NebulaBarChart.vue`) — fuente: design.md filas 22-23, AC-048.1; porque: AC-048.1 nombra estos componentes
  - [ ] 1.26 Renombrar DonutChart a NebulaDonutChart (`charts/DonutChart.vue` -> `charts/NebulaDonutChart.vue`) — fuente: design.md fila 24, AC-048.1; porque: mismo criterio
  - [ ] 1.27 Renombrar Sparkline a NebulaSparkline (`charts/Sparkline.vue` -> `charts/NebulaSparkline.vue`) — fuente: design.md fila 25, AC-048.1; porque: mismo criterio
  - [ ] 1.28 Actualizar `packages/ui/src/index.ts`: cada `export { default as <Viejo> } from './components/<Viejo>.vue'` pasa al nombre y ruta nuevos (grep `export { default as` para ubicar el bloque de componentes y el de graficas), sin alias; actualizar `packages/ui/tests/renombrado-humo.test.ts` y `packages/ui/tests/components.test.ts:3-5` (NButton, NAvatar, NField) a los nombres nuevos — fuente: `packages/ui/src/index.ts` (grep), TD-04; porque: la API publica debe exponer solo los nombres definitivos
  - [ ] 1.28a Renombrar los artefactos ligados al nombre (design.md «Alcance del renombrado fuera de src»), con `git mv`: historias `<Nombre>.story.vue` e ids `<Story>`/`<Variant>` en minusculas (`nbutton` -> `nebulabutton`), `packages/ui/e2e/<Nombre>.*.spec.ts` y fixtures, claves de `packages/ui/perf-entries.json` y `perf-budget.json` (y rutas), pruebas existentes `packages/ui/tests/<Nombre>.test.ts`, textos e importaciones de `tests/features/` y `tests/steps/`, `docs/catalog/registro-validacion/<Nombre>.md`; regenerar `docs/catalog/baseline-calidad.md` con `npm run baseline -w @nebula/ui`. Las capturas locales ignoradas se borran; si ya hay referencias de CI versionadas, se regeneran solo en CI. Verificacion: `npm run perf -w @nebula/ui`, `npm run test:a11y -w @nebula/ui` y `npx cucumber-js` en verde — fuente: contratos de HITO-003 y plan de HITO-003 (cross-flow: HITO-019 renombra historia, specs, capturas, ids y entrada de peso); porque: sin ello el renombrado rompe las compuertas
  - [ ] 1.29 Grep de nombres viejos, incluido lo creado en HITO-004 a HITO-018: `grep -rnE "\b(NButton|NIcon|NLoader|NBadge|NAvatar|NAvatarStack|NProgress|NSkeleton|NCard|NField|NSelect|NDatePicker|NObjectPicker|NSwitch|NCheckbox|NSegmented|NModal|FloatingBar|GlassMenu|ToastHost|TooltipHost|AreaChart|BarChart|DonutChart|Sparkline)\b" packages/ui/src packages/ui/tests packages/ui/e2e packages/ui/perf-entries.json packages/ui/perf-budget.json tests scripts` debe devolver 0 lineas (revisar tambien etiquetas kebab `<n-button`, `<glass-menu`; las clases CSS `.n-icon` y `.n-num` no cambian) — fuente: TD-04; porque: los hitos 4 a 18 compusieron sobre los nombres N*
  - [ ] 1.30 Actualizar `apps/demo/src` (App.vue, `views/*.vue`, `components/layout/*.vue`, `components/UserAvatar.vue`, `components/UserAvatarStack.vue`) y `apps/demo/src/main.ts` a los nombres nuevos; mismo grep del 1.29 sobre `apps/demo/src` debe dar 0; `npm run typecheck` en verde — fuente: conteo grep en design.md Contexto; porque: la demo es el unico consumidor
  - [ ] 1.31 Grep final de rutas: `grep -rnE "components/(N[A-Z]|FloatingBar|GlassMenu|ToastHost|TooltipHost)|charts/(AreaChart|BarChart|DonutChart|Sparkline)" packages apps tests scripts --include=*.ts --include=*.vue --include=*.json --include=*.mjs --include=*.feature --exclude-dir=node_modules --exclude-dir=dist` sin resultados — fuente: TD-04; porque: capturar rutas que el grep de nombre no ve
  - [ ] 1.31a Pagar TD-15 en todo `.vue` que el renombrado toca (libreria y demo): `node scripts/check-vue-styles.mjs --base <base>` revisa el archivo entero; sustituir cada color, radio y sombra literal por tokens de `@nebula/tokens` con el mismo valor visual (crear los que falten, p. ej. `--on-danger`; no editar DESIGN.md), borrar `.has-icon` y quitar de esos archivos los comentarios que `.claude/rules/comentarios.md` prohibe. Verificacion: el script sale con 0 — fuente: TD-15, TD-30, plan de HITO-003 paso 1.13; porque: la compuerta bloquea el increment
  - [ ] 1.31b TD-19 y parte de TD-12: quitar `any` de la API publica (`update:modelValue` de NebulaSegmented tipado `string | number` o generico; `grep -rnE "\bany\b" packages/ui/src` a 0) y usar `WeakMap` en `utils/ctx.ts` y `utils/tooltip.ts`, con pruebas — fuente: TD-19, TD-12; porque: nada se ha publicado y HITO-020 la deja a este hito
  - [ ] 1.32 Actualizar `docs/catalog/ui-components.md`, `packages/ui/README.md`, `docs/ARCHITECTURE.md`, `docs/concepts/visual-language.md` y `docs/to-skills/*.md` (grep `NButton` en `docs`, salvo ADR y ledger) con los nombres nuevos; invocar docs-rewrite en modo --check — fuente: `docs/catalog/ui-components.md`; porque: la documentacion no puede nombrar componentes que ya no existen
  - [ ] 1.33 Escenarios Gherkin en `tests/features/hito-019-us-048-renombrado.feature` (`# language: es`, adversariales primero, un solo `@happy` al final) con steps en `tests/steps/hito-019-us-048-renombrado.steps.ts` (`tsx`, `tests/support/vue-sfc.cjs`), cada escenario con `@cubre:AC-048.1`: (a) el nombre viejo ya no se exporta; (b) NebulaProvider conserva su nombre; (c, @happy) cada nombre `Nebula*` se importa desde el indice de `@nebula/ui` — gherkin-gen · fuente: `cucumber.js:1`, plantilla `plans/_TEMPLATE/example.feature`; porque: etapa gherkin bloqueante
  - [ ] 1.34 Verificacion funcional con Playwright sobre la demo (`npm run dev`, `http://localhost:5173`; la demo no tiene rutas, las vistas se abren desde la navegacion, `openView` en `apps/demo/src/stores/workspace.ts`): 1) abrir la vista Kit y ver botones, tarjetas, iconos y graficas renderizados sin errores de consola; 2) abrir un NebulaModal y NebulaDatePicker desde la vista que los usa y comprobar que se muestran; 3) lanzar un toast y verlo en NebulaToastHost — fuente: `apps/demo/src/views/KitView.vue`; porque: el renombrado no tiene diferencia visual y debe comprobarse en navegador
- Conexiones: gherkin-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, `theme-check-vue`, gherkin, `npm test -w @nebula/ui`, `npx cucumber-js`, mutation (etapa de `pipeline.json`, `break` 0); `check:changed` se exige desde el increment 3, cuando existen las pruebas de los 26
- Criterio de aceptacion: AC-048.1 en cuanto a nombres; grep de 1.29, 1.30 y 1.31 en 0; typecheck y `theme-check-vue` verdes; ADR 0021 redactado (proposed)
- Revision de planeacion: PASO (segunda pasada independiente 2026-12-04: hallazgos corregidos; correcciones sin tercera revision)

### Increment 2: Densidad, cifras y estados en los 26 (US-048) — cubre spec AC-048.1, AC-048.2, AC-048.3
- Justificacion / fuentes: US-048 en `requerimientos.md:1136`; dependencias US-051, US-053, US-066. Cada paso sigue la fila del componente en la tabla de design.md y consume la «API publica que exporta este hito» del design.md de HITO-002 (tokens bajo `data-density`, `resolveStatus`, `.n-num`). Las lineas citadas son del codigo de hoy: reubicar con grep sobre el archivo `Nebula*`.
- Pasos:
  - [ ] 2.1 NebulaButton: sustituir alturas y espaciados fijos por los tokens de densidad en `NebulaButton.vue` y garantizar objetivo >= 24x24 px en modo compacto, incluido el boton solo icono; verificacion: prueba `NebulaButton.test.ts` mide la clase/variable de densidad en ambos modos y Playwright mide `getBoundingClientRect` >= 24 px en compacto — fuente: AC-051.2 (`requerimientos.md:1198-1215`), TD-15 (`NButton.vue:53,58` estilos quemados); porque: AC-048.1
  - [ ] 2.2 NebulaIcon: confirmar que `size` no actua como objetivo tactil y que, cuando va dentro de un control, el control aporta los 24 px; sin cambio de estilos si se confirma; registrar «no aplica densidad: motivo» en `docs/catalog/registro-validacion/NebulaIcon.md` — fuente: design.md fila NebulaIcon; porque: AC-048.1 exige determinar la aplicabilidad por componente
  - [ ] 2.3 NebulaLoader: sustituir el tamano fijo 48 (`NLoader.vue:4`) por una variable del token de densidad (supuesto — verificar token) respetando `size` explicito — fuente: design.md fila NebulaLoader; porque: AC-048.1
  - [ ] 2.4 NebulaBadge: tokens de densidad en `.s-sm`/`.s-md` (`NBadge.vue:10`); numeros del slot con la clase `.n-num` (AC-048.2) — fuente: ADR 0005 (`docs/adr/0005-cifras-tabulares.md`), AC-053.1 (`requerimientos.md:1244-1265`); porque: AC-048.1 y AC-048.2
  - [ ] 2.5 NebulaBadge estados: el `tone` ('success'|'info'|'warning'|'error'|'neutral', `NBadge.vue:5`) queda en los cuatro tonos y gana la prop opcional `status?: string` resuelta con `resolveStatus` (tono, icono y `labelKey` como texto por defecto del slot; id desconocido se comprueba con `hasStatus`); `neutral` sale del tipo, el defecto pasa a `info` y se ajustan los usos en `packages/ui/src` y `apps/demo/src` (supuesto — verificar, pregunta abierta 2); icono y texto siempre presentes (`NBadge.vue:11`) — fuente: AC-053.2/AC-053.3, `biblia/notas.md:6`, ADR 0006 superado por ADR 0019; porque: AC-048.3
  - [ ] 2.6 NebulaAvatar: tokens de densidad en el tamano base (`NAvatar.vue:5`, TD-05) manteniendo `size` explicito — fuente: design.md fila NebulaAvatar; porque: AC-048.1
  - [ ] 2.7 NebulaAvatarStack: contador `+{{ people.length - max }}` (`NAvatarStack.vue:9`) con `tabular-nums` y alineado a la derecha del grupo; `size` por defecto 30 (`NAvatarStack.vue:3`) derivado del token — fuente: AC-053.1; porque: AC-048.1 y AC-048.2
  - [ ] 2.8 NebulaProgress: alto de 8 px (`NProgress.vue:12`) por token de densidad; estados: `tone` 'primary'|'warning'|'error'|'success' (`NProgress.vue:2`) con sub-estado, icono y texto para warning/error/success, 'primary' como enfasis sin estado (supuesto — verificar, pregunta abierta 2); sin cifra visible: «no aplica cifras» en el registro — fuente: AC-053.2/053.3; porque: AC-048.1, AC-048.3
  - [ ] 2.9 NebulaSkeleton: confirmar que no es objetivo tactil ni muestra estados (`NSkeleton.vue` solo `w`,`h`,`r`, `aria-hidden`); registrar «no aplica» con motivo — fuente: `NSkeleton.vue:2-4`; porque: AC-048.1/048.3 por componente
  - [ ] 2.10 NebulaCard: relleno `padded` y espaciado de `g-head`/`g-body` por tokens de densidad — fuente: `NCard.vue:3-12`; porque: AC-048.1
  - [ ] 2.11 NebulaField: alto del control y espaciados (TD-05 `NField.vue:77`) por tokens; error y exito (ya con icono y texto, `NField.vue:47-52`) mapeados a sub-estado de tono; con `type="number"` el input usa `.n-num` (AC-048.2); `id`/`describedBy`/`invalid` siguen funcionando — fuente: TD-05, AC-053.2; porque: AC-048.1, AC-048.3
  - [ ] 2.12 NebulaSelect: `min-height` de control y de cada opcion (TD-05 `NSelect.vue:84`) por tokens, opcion >= 24 px en compacto — fuente: AC-051.2; porque: AC-048.1
  - [ ] 2.12a TD-09 en NebulaSelect (supuesto — verificar, pregunta abierta 8): primero pruebas de caracterizacion (abrir, volteo, `maxHeight`, clic fuera, Escape, Tab, foco devuelto, `id`/`describedBy`/`invalid`), despues sustituir el calculo de posicion y el listener `away` por `useFloating` y `useDismiss`, sin cambiar la capa y Escape que dejo HITO-013 — fuente: TD-09, design.md de HITO-013; porque: ningun otro hito paga el refactor interno
  - [ ] 2.13 NebulaDatePicker: celdas `.d` de 38x38 (`NDatePicker.vue:100`) por tokens, minimo 24x24 en compacto; numeros de dia con `tabular-nums` — fuente: AC-051.2, AC-053.1; porque: AC-048.1, AC-048.2
  - [ ] 2.13a TD-09 en NebulaDatePicker (supuesto — verificar): mismo procedimiento que 2.12a, incluido el evento `blur` al cerrar — fuente: TD-09; porque: idem
  - [ ] 2.13b TD-10 (parte de accesibilidad): en NebulaSelect y NebulaDatePicker el control referencia su propio mensaje de error o ayuda con `aria-describedby`, concatenado con la prop externa `describedBy` — fuente: TD-10, TD-20; porque: hoy solo NField lo hace
  - [ ] 2.14 NebulaObjectPicker: filas y chips (TD-05 `NObjectPicker.vue:67-70`) por tokens; verificar que el boton quitar sigue >= 24x24 (HITO-002 ya lo fijo en `--tap`) — fuente: AC-051.2; porque: AC-048.1
  - [ ] 2.15a NebulaSwitch: pista y pulgar (`NSwitch.vue:13-18`) con tokens de densidad y area tactil >= 24 px — fuente: TD-05; porque: AC-048.1
  - [ ] 2.15b NebulaCheckbox: caja (`NCheckbox.vue:15`) con tokens de densidad y area tactil >= 24 px — fuente: TD-05; porque: AC-048.1
  - [ ] 2.15c NebulaSegmented: segmentos (`NSegmented.vue:18-19`) con tokens de densidad y area tactil >= 24 px — fuente: TD-05; porque: AC-048.1
  - [ ] 2.16 NebulaModal: relleno y botones de cabecera por tokens (`NModal.vue`) — fuente: TD-22, TD-05; porque: AC-048.1
  - [ ] 2.17 NebulaModal: borrar el atributo `v-if="modelValue || true"` de `.layer` (no sustituirlo por `v-if="modelValue"`, que cortaria la animacion de salida); render identico, y siguen en verde las pruebas de NebulaConfirm y NebulaPrompt (dependen del orden en `body`) — fuente: TD-12; porque: condicion muerta
  - [ ] 2.18 NebulaFloatingBar: alto y relleno de la barra por tokens (`FloatingBar.vue:7`) — fuente: design.md; porque: AC-048.1
  - [ ] 2.19 NebulaGlassMenu: alto de item por tokens (TD-05 `GlassMenu.vue:55,57`), color quemado de `GlassMenu.vue:60` por variable (TD-15) — fuente: TD-05, TD-15; porque: AC-048.1 y regla de tokens
  - [ ] 2.20 NebulaToastHost: relleno por tokens (TD-05 `ToastHost.vue:30`); estados: `t.tone` (`ToastHost.vue:11`) a los cuatro tonos con sub-estado, icono y texto — fuente: AC-053.2/053.3; porque: AC-048.1, AC-048.3
  - [ ] 2.20a TD-11 (supuesto — verificar, pregunta abierta 9): los `@media (max-width: 640px)` de NebulaModal, NebulaToastHost y NebulaFloatingBar pasan a 720px, igual que `BP.mobile` (`utils/useMedia.ts:3`), con una prueba que compare ambos valores — fuente: TD-11; porque: JS y CSS difieren
  - [ ] 2.21 NebulaTooltipHost: confirmar que no es objetivo tactil (`TooltipHost.vue:7`, `pointer-events: none`), registrar «no aplica» con motivo — fuente: `TooltipHost.vue`; porque: aplicabilidad por componente
  - [ ] 2.22 NebulaProvider: verificar que expone el modo de densidad (supuesto — verificar con HITO-002) y que `data-density` o equivalente llega a todos los hijos; sin cambio si ya lo hace; quitar los comentarios de `NebulaProvider.vue:6-7` (TD-30) — fuente: `NebulaProvider.vue`, TD-30; porque: AC-048.1
  - [ ] 2.22a Refactor de las cuatro graficas existentes (TD-16, TD-11): escalas con guardas de `utils/chartScale.ts` (arreglos vacios, un solo punto, total o maximo 0, sin `NaN`), constantes de dibujo con nombre, color de serie con `seriesColor` de `utils/chartPalette.ts`, `color` opcional en DonutChart; props actuales sin cambios (supuesto — verificar, pregunta abierta 10); pruebas adversariales primero — fuente: TD-16, design.md de HITO-014; porque: HITO-014 deja el refactor a este hito
  - [ ] 2.23 NebulaAreaChart: alto y rellenos por token; valores del tooltip (`AreaChart.vue:47`) con `tabular-nums` y alineados a la derecha; color de serie por variable — fuente: AC-053.1, TD-15 (`AreaChart.vue:59`); porque: AC-048.1, AC-048.2
  - [ ] 2.24 NebulaBarChart: `height` por defecto 190 (`BarChart.vue:8`) por token; valores del `title` de cada barra tabulares; color quemado `BarChart.vue:26` por variable — fuente: TD-15; porque: AC-048.1, AC-048.2
  - [ ] 2.25 NebulaDonutChart: `size` por defecto 170 (`DonutChart.vue:12`) por token; leyenda con valores tabulares a la derecha; color `DonutChart.vue:30` por variable — fuente: TD-15; porque: AC-048.1, AC-048.2
  - [ ] 2.26 NebulaSparkline: 88x32 fijo por token; `tone` 'up'|'down' (`Sparkline.vue:3`) a tonos exito/error: con `tone` pinta icono y texto accesible; sin `tone` sigue `aria-hidden` (supuesto — verificar, pregunta abierta 3; comprobar que las pruebas de NebulaStat siguen verdes); sin cifras: «no aplica» — fuente: AC-053.2; porque: AC-048.1, AC-048.3
  - [ ] 2.26a NebulaHotkeysHelp usa NebulaKbd para dibujar las teclas (supuesto — verificar, pregunta abierta 11) — fuente: design.md de HITO-016; porque: pieza canonica de teclas
  - [ ] 2.27 Escenarios Gherkin `tests/features/hito-019-us-048.feature` (`# language: es`, adversariales primero, un solo `@happy` al final) y steps `tests/steps/hito-019-us-048.steps.ts` con `@cubre:AC-048.1`, `@cubre:AC-048.2`, `@cubre:AC-048.3`: (a) modo compacto reduce la altura de NebulaButton y NebulaSelect; (b) objetivo tactil >= 24 px en compacto; (c) cifra tabular en NebulaDatePicker y NebulaDonutChart; (d) tone 'neutral' ya no se acepta como estado; (e) un estado se distingue por icono y texto sin depender del color — gherkin-gen · fuente: AC-048.x; porque: etapa gherkin
  - [ ] 2.28 Pruebas por componente de este increment: un archivo `packages/ui/tests/Nebula<Nombre>.test.ts` por componente de los 26 (se amplian los ya existentes tras 1.28a; no se duplican) (happy-dom, @vue/test-utils): modo compacto y comodo, objetivo tactil, tabular-nums donde aplica, tonos/sub-estados donde aplica; adversarial primero, happy path al final — test-gen · fuente: ADR 0012 (`docs/adr/0012-umbrales-de-calidad-y-pipeline.md`), notas.md:7; porque: ningun componente sin probar
  - [ ] 2.28a Una historia por cada uno de los 26 junto al componente (`packages/ui/src/components/Nebula<Nombre>.story.vue`, graficas en `src/charts/`), segun el contrato de HITO-003 (`<Story id>`, `<Variant id="<storyId>-<estado>">`, `data-testid="story-root"`); la de NebulaButton ya existe — fuente: AC-054.1; porque: las auditorias de 2.29 necesitan las historias
  - [ ] 2.29 Auditoria de contraste: specs `packages/ui/e2e/Nebula<Nombre>.a11y.spec.ts` (`@a11y`) con `auditStory` y `measureContrast` sobre `/__sandbox.html` en comodo y compacto confirman 4.5:1 en texto y 3:1 en controles/iconos (AC-055.2); `npm run test:a11y -w @nebula/ui`; registrar resultados — fuente: AC-055.2 (`requerimientos.md:1288-1309`); porque: la densidad cambia tamanos y puede romper contraste
  - [ ] 2.30 doc-check: actualizar docs del flujo con docs-rewrite (`docs/catalog/ui-components.md`, `docs/catalog/design-tokens.md` si cambian tokens) — fuente: docs-rewrite; porque: el catalogo describe estos componentes
- Conexiones: gherkin-gen, test-gen, docs-rewrite
- Pipeline del increment: `npm run typecheck`, theme-check, `theme-check-vue`, gherkin, `npm test -w @nebula/ui`, `npx cucumber-js`, mutation
- Criterio de aceptacion: AC-048.1, AC-048.2, AC-048.3 verificables y verdes; theme-check en verde; registros de validacion por componente
- Verificacion funcional: Playwright sobre Histoire (HITO-003) o la demo: 1) alternar densidad comoda/compacta y comprobar menor altura de NebulaSelect; 2) `getBoundingClientRect` de un NebulaButton solo icono >= 24x24 en compacto; 3) abrir NebulaDatePicker y ver dias alineados con tabular; 4) mostrar un NebulaBadge de cada tono y verificar icono + texto
- Revision de planeacion: PASO (segunda pasada independiente 2026-12-04: hallazgos corregidos; correcciones sin tercera revision)

### Increment 3: Textos, pruebas, documentacion y requisitos comunes de los 26 (US-049) — cubre spec AC-049.1, AC-049.2, AC-049.3
- Justificacion / fuentes: US-049 en `requerimientos.md:1157`; dependencias US-052 (diccionario), US-054 (catalogo), US-056 (umbrales). Textos con `useI18n().t` y claves `nebula.<componente>.<texto>` en `utils/i18n/{es,en}.ts` (API de HITO-002).
- Pasos:
  - [ ] 3.1 NebulaLoader: reemplazar `label: 'Cargando'` (`NLoader.vue:4`) por la clave del diccionario con es por defecto y en incluido — fuente: AC-052.1 (`requerimientos.md:1222-1243`), ADR 0008; porque: AC-049.1
  - [ ] 3.2 NebulaProgress: `aria-label` 'Progreso' (`NProgress.vue:6`) a diccionario — fuente: AC-052.1; porque: AC-049.1
  - [ ] 3.3 NebulaToastHost: 'Notificaciones' (`:9`) y 'Cerrar notificación' (`:14`) a diccionario — fuente: AC-052.1, TD-01; porque: AC-049.1
  - [ ] 3.4 NebulaFloatingBar: 'Acciones sobre la selección' (`FloatingBar.vue:7`) a diccionario — fuente: AC-052.1; porque: AC-049.1
  - [ ] 3.5 NebulaModal: 'Cerrar ventana' (`NModal.vue:57`) a diccionario; comprobar con `locale='en'` la X en los anfitriones NebulaConfirm y NebulaPrompt y en NebulaTreeSelect y NebulaSortableList, y retirar la observacion de sus registros de validacion — fuente: AC-052.1, design.md de HITO-008 y HITO-012; porque: AC-049.1
  - [ ] 3.6 NebulaObjectPicker: verificar que no queda texto fijo (HITO-002 ya migro sus textos como piloto); migrar solo residuos — fuente: AC-052.1, plan de HITO-002; porque: AC-049.1
  - [ ] 3.7 NebulaSelect: 'Seleccionar…' (`NSelect.vue:48`) y cualquier otro texto de `NSelect.vue:55` a diccionario — fuente: AC-052.1, TD-20; porque: AC-049.1
  - [ ] 3.7a NebulaGlassMenu: nombre accesible por defecto 'Menú' (`GlassMenu.vue:38`) a diccionario — fuente: AC-052.1, TD-01; porque: AC-049.1
  - [ ] 3.8 NebulaDatePicker textos: verificar que HITO-002 los dejo en el diccionario (tambien tras 2.13a); migrar solo residuos — fuente: AC-052.1, plan de HITO-002; porque: AC-049.1
  - [ ] 3.9 NebulaDatePicker formato: verificar `grep -n "es-MX" NebulaDatePicker.vue` vacio y la prop `region` de HITO-002 — fuente: US-070; porque: regresion del renombrado y del refactor
  - [ ] 3.10 NebulaField: ' (obligatorio)' (`NField.vue:38`) a diccionario — fuente: TD-01; porque: AC-049.1
  - [ ] 3.11 NebulaAreaChart: `aria-label` 'Gráfica de … y …' (`AreaChart.vue:30`) a diccionario con lista de series interpolada — fuente: AC-052.1; porque: AC-049.1
  - [ ] 3.12 NebulaBarChart: `aria-label` 'Barras: … y …' (`BarChart.vue:8`) a diccionario — fuente: AC-052.1; porque: AC-049.1
  - [ ] 3.13 NebulaDonutChart: 'Distribución: ' (`DonutChart.vue:12`) a diccionario — fuente: AC-052.1; porque: AC-049.1
  - [ ] 3.14 Barrido de textos restantes: `grep -rnE "aria-label=\"[A-Za-zÁ-ú]|placeholder=\"|title=\"|'[A-ZÁ-Ú][a-zá-ú]+ " packages/ui/src` no debe encontrar texto fijo en los 26; los textos del dominio (`name`, `menu.title`, `tip.text`) los aporta el llamador (AC-052.2) — fuente: AC-052.1, AC-052.2; porque: no dejar textos sin traducir
  - [ ] 3.14a TD-24 y NebulaStat (supuesto — verificar, pregunta abierta 11): en la demo sustituir las tarjetas de indicador repetidas por NebulaStat, los chips por NebulaChip y los menus de estado por un helper unico (ubicar con grep desde la fila TD-24 en HomeView, ProjectDetailView, ClientsView, CalendarView, TasksView y ProjectsView; lo ya sustituido por HITO-007/011 no se rehace); `theme-check-vue` verde y comprobacion en navegador — fuente: TD-24, design.md de HITO-015; porque: ningun hito previo la cubre
  - [ ] 3.14b Formatos de la demo que HITO-002 dejo fuera: `grep -rnE "toLocale|Intl\.|es-MX|MXN" apps/demo/src` y migrar a `formatDate`/`formatNumber`/`formatMoney` (queda solo `nebula.regions.json` y datos de ejemplo); verificar con `?region=us` — fuente: plan de HITO-002 paso de formato de la demo, TD-17; porque: la demo debe cambiar con la region
  - [ ] 3.15 Pruebas de los 26: completar `packages/ui/tests/Nebula<Nombre>.test.ts` (uno por cada componente de design.md) con props, emits, slots, ARIA, teclado, ES/EN y presentacion; cobertura por archivo 80 % — test-gen · fuente: AC-049.2, notas.md:7; porque: AC-049.2 sin exencion de presentacion/UI
  - [ ] 3.16 Pruebas de singletons: `packages/ui/tests/stores.test.ts` y pruebas de `NebulaToastHost`/`NebulaGlassMenu`/`NebulaTooltipHost` aisladas por reset de modulo — test-gen · fuente: `packages/ui/src/stores/toasts.ts`, `menu.ts`, `utils/tooltip.ts`; porque: evitan estado compartido entre archivos en paralelo
  - [ ] 3.17 Verificar que `stryker-config.json > mutate` incluye `components/**/*.vue` y `charts/**/*.vue` (lo hace HITO-003); no editar si esta — fuente: plan de HITO-003, ADR 0012; porque: sin esto la mutacion de AC-049.2 no cubre los 26
  - [ ] 3.18 Auditoria de accesibilidad de los 26: ampliar los specs de 2.29 con teclado, etiqueta y movimiento reducido (`auditStory` sin violaciones), corrigiendo lo hallado (TD-20), mas revision manual con lector de pantalla (NVDA o VoiceOver) de al menos NebulaModal, NebulaDatePicker, NebulaSelect, NebulaObjectPicker, NebulaToastHost y NebulaGlassMenu; resultados en `docs/catalog/registro-validacion/<componente>.md` — fuente: AC-055.1, AC-055.3, TD-20; porque: foco visible, teclado, etiqueta accesible y movimiento reducido por componente
  - [ ] 3.19 Presupuesto de peso (US-057): anadir los 26 a `packages/ui/perf-entries.json` (`"Nebula<Nombre>": "src/components/Nebula<Nombre>.vue"`, graficas en `src/charts/`) y correr `npm run perf -w @nebula/ui -- <los 26>` con exit 0; una entrada sobre la base exige `motivo` en `perf-budget.json`; no se crean entradas publicadas nuevas (mecanismo de HITO-016) — fuente: US-057, contrato de HITO-003; porque: importar un componente no debe engordar la aplicacion
  - [ ] 3.20 Catalogo: completar las historias de 2.28a con cada estado de cada componente, en claro y oscuro; `npm run story:build -w @nebula/ui` verde — fuente: AC-054.1; porque: AC-049.3
  - [ ] 3.21 Matriz de capturas: `packages/ui/e2e/Nebula<Nombre>.visual.spec.ts` (`@visual`) que recorre las variantes por `buildMatrix()` (8 = tema x densidad x movimiento); la prueba `matrix.test.ts` de HITO-003 exige un spec por historia; en local `npm run test:visual -w @nebula/ui -- --update-snapshots` y segunda corrida verde (referencias ignoradas); las versionadas solo desde CI, diferidas mientras no haya remoto (HITO-020) — fuente: AC-054.2, AC-054.3, notas.md; porque: AC-049.3
  - [ ] 3.22 Cobertura y mutacion de los 26: `npm run check:changed -w @nebula/ui -- --base <base>` (80/60 por archivo; los 26 entran porque todos se renombran o editan) y `npm run baseline -w @nebula/ui`; adjuntar la fila de cada uno de los 26 — fuente: AC-049.2, contrato de HITO-003; porque: evidencia de AC-049.2 y AC-056.3
  - [ ] 3.23 Registrar el resultado de cada componente en `docs/catalog/registro-validacion/<Nombre>.md` contra `docs/catalog/checklist-validacion-componentes.md` (26 registros); si un componente no pasa, no se acepta (AC-066.3) — fuente: AC-066.2/066.3; porque: los 26 pasan por el mismo checklist
  - [ ] 3.24 Escenarios Gherkin `tests/features/hito-019-us-049.feature` (`# language: es`, adversariales primero, un solo `@happy` al final) y steps `tests/steps/hito-019-us-049.steps.ts` con `@cubre:AC-049.1`, `@cubre:AC-049.2`, `@cubre:AC-049.3`: (a) cambiar el diccionario a ingles cambia 'Cargando' a 'Loading' sin tocar el componente; (b) un texto del dominio no sale del diccionario; (c) fecha en en-US vs es-MX; (d) cada componente tiene historia y matriz de capturas — gherkin-gen · fuente: AC-049.x; porque: etapa gherkin
  - [ ] 3.25 doc-check con docs-rewrite sobre `docs/catalog/ui-components.md` y `docs/catalog/quality-pipeline.md`; actualizar en `docs/TECH_DEBT.md` el estado de las filas segun la tabla de deuda de este plan — fuente: docs-rewrite; porque: catalogo y ledger vigentes
- Conexiones: gherkin-gen, test-gen, docs-rewrite
- Pipeline del increment: `npm run typecheck`, theme-check, `theme-check-vue`, gherkin, `npm test -w @nebula/ui`, `npx cucumber-js`, `npx stryker run stryker-config.json`, `check:changed`, `test:a11y`, `test:visual`, `test:browsers`, `perf`
- Criterio de aceptacion: AC-049.1, AC-049.2, AC-049.3 verificables y verdes (referencias de CI declaradas como diferidas); AC-056.3 cumplido para los 26; AC-055.5 queda con la auditoria automatica pasada y la firma humana `pendiente` hasta que la persona la firme
- Verificacion funcional: Playwright sobre Histoire o la demo: 1) cambiar idioma a ingles y ver 'Loading' en NebulaLoader y 'Today' en NebulaDatePicker; 2) abrir NebulaModal con teclado (Tab, Escape) y verificar foco visible; 3) activar movimiento reducido y comprobar que NebulaProgress no anima; 4) abrir la historia de cada componente y comprobar claro/oscuro
- Revision de planeacion: PASO (segunda pasada independiente 2026-12-04: hallazgos corregidos; correcciones sin tercera revision)

### Increment 4 (ultimo): QA Increment - cubre spec AC-048.1, AC-048.2, AC-048.3, AC-049.1, AC-049.2, AC-049.3
- Justificacion / fuentes: ultimo increment obligatorio de `/bossdream-plan`; QA profundo con `bossdream.json:68-70` (`qa.mode: costoso`).
- Pasos:
  - [ ] 4.1 Ejecutar la skill `bossdream-core:qa-increment` (la invoca el agente en `/bossdream-implement`): inventario de pruebas, QA Manager, `bossdream-core:qa-run` en modo costoso (casos obligatorios uno por uno), Test Critic, re-verificacion — fuente: skills bossdream-core:qa-increment y bossdream-core:qa-run; porque: cierre de calidad del hito
  - [ ] 4.2 Flujos multi-componente con `bossdream-core:flow-test-gen`: (a) NebulaObjectPicker abre NebulaModal, busca, aplica y cierra; (b) NebulaDatePicker abre, navega meses, elige hoy, limpia; (c) toast se emite, aparece en NebulaToastHost y se cierra; (d) menu contextual (`openMenu`, `NebulaGlassMenu`) y cierre con Escape; (e) cambio de diccionario y densidad en NebulaProvider con varios hijos — fuente: ciclo all-transitions de flow-test-gen; porque: son flujos entre componentes
  - [ ] 4.3 PRUEBAS SIMULTANEAS OBLIGATORIAS: el Test Inventory marca por caso si es paralelizable. Se ejecutan en simultaneo, dentro de cada ejecutor (Vitest `fileParallelism`, Playwright con varios workers, Stryker con `concurrency`), unitarias, Gherkin, accesibilidad, regresion visual y mutacion por archivo independiente; `qa-run` en modo costoso sigue recorriendo los casos obligatorios uno por uno y ninguno se omite. Se serializan con motivo escrito: pruebas sobre `stores/toasts.ts`, `stores/menu.ts`, `utils/tooltip.ts` (singletons de modulo), `stores/theme.ts` (localStorage), `perf` y `test:fps` (compiten por CPU) y el cierre de cobertura global — fuente: instruccion del usuario en `/bossdream-plan`; porque: se esta probando la capacidad de multitesting simultaneo
  - [ ] 4.4 El Reporte de Desarrollo incluye la tabla «paralelo / serial / motivo» con tiempos de cada tanda — fuente: misma instruccion; porque: evidencia de que el multitesting funciono
- Conexiones: `bossdream-core:qa-increment`, `bossdream-core:qa-run`, `bossdream-core:flow-test-gen`, `bossdream-qa-planner`, `bossdream-qa-auditor`
- Pipeline del increment: `test-checks` en verde con veredicto `QA VERDICT: ACCEPTED`
- Criterio de aceptacion: veredicto ACCEPTED sin razones abiertas y reporte con la tabla paralelo/serial; ninguna prueba paralelizable corrida en serie sin justificacion
- Verificacion funcional: la ejecuta `qa-run` con Playwright sobre Histoire y la demo
- Revision de planeacion: PASO (segunda pasada independiente 2026-12-04: hallazgos corregidos; correcciones sin tercera revision)
