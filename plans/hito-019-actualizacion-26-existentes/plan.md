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

Orden por dependencias: HITO-001 (checklist, sub-estados), HITO-002 (densidad, diccionario, cifras/estados, iconos, formato regional) y HITO-003 (infraestructura de pruebas, catalogo) deben estar cerrados. Alternativas de agrupamiento: `bossdream_projects/sistema-diseno-nebula/.bossdream-project/hitos.json`.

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
| apps/demo (importa NButton, NCard, NIcon...) | grep de nombres en `apps/demo/src` | Si | Paso 1.30 en el mismo increment |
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
| TD-06 (ProjectsView acoplada) | No se paga: la paga HITO-007/011; aqui solo cambian las importaciones (paso 1.30) |
| TD-07 (carcasa de la demo) | No se paga: la pagan HITO-009/010/011; aqui solo importaciones |
| TD-10 (bloque label/control duplicado) | No se paga: la paga HITO-006 con NebulaFormField; aqui solo se renombra NebulaField |
| TD-12 (defectos latentes, `|| true` en `NModal.vue:51`) | Se paga solo lo que toca el modulo renombrado: paso 2.17 retira `|| true`; el resto lo pagan HITO-012/013 |
| TD-14 (iconos) | No se paga: la pagan HITO-001/002/020; aqui solo `NebulaIcon` conserva su API |
| TD-15 (estilos quemados) | Se paga en los pasos de densidad que tocan esos archivos (2.1, 2.19, 2.23, 2.24, 2.25) |
| TD-16 (graficas sin guardas) | No se paga: la paga HITO-014/015; aqui las graficas solo se renombran y reciben densidad/cifras |
| TD-19 (`any` en API publica) | No se paga: se tocaria la API de NSegmented/NSelect; queda para HITO-004/020 |
| TD-20 (accesibilidad inconsistente) | Se paga en el paso 3.18 (axe sobre los 26) y en los pasos de a11y del registro de validacion |
| TD-22 (NModal complejo) | No se paga: la paga HITO-013 |
| TD-24 (duplicacion en demo) | No se paga: la paga HITO-015/007/011 |
| TD-30 (comentarios prohibidos, lineas largas) | Se paga la parte de comentarios en los pasos 1.4, 1.6, 1.20 y 2.22 (NButton, NLoader, NModal, NebulaProvider); Prettier no se activa aqui |

## Increments

### Increment 1: Renombrado de los 25 existentes al prefijo Nebula (base de US-048 / AC-048.1) — cubre spec AC-048.1
- Justificacion / fuentes: AC-048.1 (`requerimientos.md:1149`) nombra `NebulaAreaChart`, `NebulaBarChart`, `NebulaDonutChart`, `NebulaSparkline`; decision del usuario `biblia/notas.md:6`. Se entrega primero para que el resto del hito use los nombres definitivos.
- Dependencias: HITO-001, HITO-002 y HITO-003 cerrados (detener si no). Supuesto — verificar: `grep -n "environment" packages/ui/vitest.config.ts` muestra happy-dom.
- Pasos:
  - [ ] 1.0 Verificar precondiciones: `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md` existen y el checklist esta aprobado (AC-066.2); `packages/ui/vitest.config.ts` usa happy-dom; `npm test -w @nebula/ui` pasa. Si algo falla, detener — fuente: spec.md Dependencias; porque: el hito consume lo que HITO-001/002/003 entregan
  - [ ] 1.1 Redactar `docs/adr/0021-renombrado-prefijo-nebula-sin-alias.md` con la plantilla `docs/adr/0000-template.md`, status proposed hasta aprobacion del usuario: decision de renombrar sin alias, y como se resuelve la regla de deprecacion de ADR 0009 (`docs/adr/0009-api-publica-y-versionado-semantico.md:31`) para un paquete sin publicar (la primera version publica ya nace con los nombres Nebula) — fuente: `biblia/notas.md:6`, ADR 0009:16,21,31; porque: renombrar sin alias contradice «deprecar antes de eliminar» y debe quedar decidido por escrito (adr-new no es invocable por el modelo)
  - [ ] 1.2 Crear `packages/ui/tests/renombrado-humo.test.ts` que monta cada uno de los 25 existentes con props minimas (por nombre actual) y verifica que renderiza sin lanzar; verificacion: `npm test -w @nebula/ui -- tests/renombrado-humo.test.ts` en verde antes del primer renombrado — fuente: TD-02 y TD-04 (`docs/TECH_DEBT.md`), ejemplo de montaje en `packages/ui/tests/components.test.ts:7-15`; porque: red de seguridad antes del renombrado (el archivo se actualiza a los nombres nuevos en el paso 1.28)
  - [ ] 1.3 Grep de colision: `grep -rn "Nebula\(Button\|Icon\|Loader\|Badge\|Avatar\|AvatarStack\|Progress\|Skeleton\|Card\|Field\|Select\|DatePicker\|ObjectPicker\|Switch\|Checkbox\|Segmented\|Modal\|FloatingBar\|GlassMenu\|ToastHost\|TooltipHost\|AreaChart\|BarChart\|DonutChart\|Sparkline\)\b" packages/ui/src`; si algun destino ya existe (p. ej. NebulaBarChart de HITO-014), reconciliar antes de continuar — fuente: `plans/hito-014-graficas/plan.md:57`; porque: evitar sobrescribir un componente nuevo con el existente
  - [ ] 1.4 Renombrar NButton: `git mv packages/ui/src/components/NButton.vue packages/ui/src/components/NebulaButton.vue`, ajustar `name`/importaciones internas, quitar el comentario de `NButton.vue:12` (TD-30) — serena rename_symbol · bossdream-coder · fuente: design.md fila 1; porque: AC-048.1 y decision del usuario
  - [ ] 1.5 Renombrar NIcon a NebulaIcon (`components/NIcon.vue` -> `components/NebulaIcon.vue`), conservando `name`, `size`, `stroke`, `filled` — fuente: design.md fila 2, `NIcon.vue` usado en `NBadge.vue:11`; porque: mismo criterio
  - [ ] 1.6 Renombrar NLoader a NebulaLoader (`NLoader.vue` -> `NebulaLoader.vue`), quitar comentarios de `NLoader.vue:2-3` — fuente: TD-30, design.md fila 3; porque: mismo criterio y regla de comentarios
  - [ ] 1.7 Renombrar NBadge a NebulaBadge (`NBadge.vue` -> `NebulaBadge.vue`) — fuente: design.md fila 4; porque: mismo criterio
  - [ ] 1.8 Renombrar NAvatar a NebulaAvatar (`NAvatar.vue` -> `NebulaAvatar.vue`) y actualizar la importacion de `NAvatarStack.vue:2` — fuente: design.md fila 5; porque: mismo criterio
  - [ ] 1.9 Renombrar NAvatarStack a NebulaAvatarStack (`NAvatarStack.vue` -> `NebulaAvatarStack.vue`); la demo tiene sus propios `UserAvatar.vue` y `UserAvatarStack.vue` (`apps/demo/src/components/`), que no se renombran pero si actualizan su importacion — fuente: design.md fila 6; porque: mismo criterio
  - [ ] 1.10 Renombrar NProgress a NebulaProgress (`NProgress.vue` -> `NebulaProgress.vue`) — fuente: design.md fila 7; porque: mismo criterio
  - [ ] 1.11 Renombrar NSkeleton a NebulaSkeleton (`NSkeleton.vue` -> `NebulaSkeleton.vue`) — fuente: design.md fila 8; porque: mismo criterio
  - [ ] 1.12 Renombrar NCard a NebulaCard (`NCard.vue` -> `NebulaCard.vue`) — fuente: design.md fila 9; porque: mismo criterio
  - [ ] 1.13 Renombrar NField a NebulaField (`NField.vue` -> `NebulaField.vue`); coexiste con NebulaFormField de HITO-006 — fuente: design.md fila 10, `plans/hito-006-formularios-y-validacion/design.md:20`; porque: evitar fusionar APIs en un renombrado
  - [ ] 1.14 Renombrar NSelect a NebulaSelect (`NSelect.vue` -> `NebulaSelect.vue`) y el tipo `Opt` exportado como `SelectOption` (`index.ts:49`) sigue con ese alias — fuente: design.md fila 11; porque: mismo criterio
  - [ ] 1.15 Renombrar NDatePicker a NebulaDatePicker (`NDatePicker.vue` -> `NebulaDatePicker.vue`) — fuente: design.md fila 12; porque: mismo criterio
  - [ ] 1.16 Renombrar NObjectPicker a NebulaObjectPicker (`NObjectPicker.vue` -> `NebulaObjectPicker.vue`), manteniendo el tipo `PickItem` (`index.ts:50`) — fuente: design.md fila 13; porque: mismo criterio
  - [ ] 1.17 Renombrar NSwitch a NebulaSwitch (`NSwitch.vue` -> `NebulaSwitch.vue`) — fuente: design.md fila 14; porque: mismo criterio
  - [ ] 1.18 Renombrar NCheckbox a NebulaCheckbox (`NCheckbox.vue` -> `NebulaCheckbox.vue`) y actualizar `NebulaCheckboxGroup` de HITO-004 si lo importa (`plans/hito-004-entrada-y-seleccion-1/plan.md:88`) — fuente: design.md fila 15; porque: mismo criterio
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
  - [ ] 1.29 Grep de importaciones viejas en `packages/ui/src` incluyendo lo creado en HITO-004 a HITO-018: `grep -rnE "\b(NButton|NIcon|NLoader|NBadge|NAvatar|NAvatarStack|NProgress|NSkeleton|NCard|NField|NSelect|NDatePicker|NObjectPicker|NSwitch|NCheckbox|NSegmented|NModal|FloatingBar|GlassMenu|ToastHost|TooltipHost|AreaChart|BarChart|DonutChart|Sparkline)\b" packages/ui/src` debe devolver 0 lineas (comprobar tambien nombres kebab `n-button`, `glass-menu`, etc. con grep) — fuente: `plans/hito-005-entrada-y-seleccion-2/plan.md:74` (patron NButton), `plans/hito-004-entrada-y-seleccion-1/plan.md:88`; porque: los hitos 4 a 18 compusieron sobre los nombres N*
  - [ ] 1.30 Actualizar `apps/demo/src` (App.vue, `views/*.vue`, `components/layout/*.vue`, `components/UserAvatar.vue`, `components/UserAvatarStack.vue`) y `apps/demo/src/main.ts` a los nombres nuevos; mismo grep del 1.29 sobre `apps/demo/src` debe dar 0; `npm run typecheck` en verde — fuente: conteo grep en design.md Contexto; porque: la demo es el unico consumidor
  - [ ] 1.31 Grep final de colision de dos formas: `grep -rn "components/N[A-Z]" packages apps docs --include=*.ts --include=*.vue --include=*.md` y `--include=*.feature`, sin resultados salvo historico de `plans/` — fuente: TD-04; porque: capturar rutas de importacion que el grep de nombre no ve
  - [ ] 1.32 Actualizar `docs/catalog/ui-components.md`, `packages/ui/README.md` y `docs/ARCHITECTURE.md` (grep `NButton`) con los nombres nuevos; invocar docs-rewrite en modo --check — fuente: `docs/catalog/ui-components.md`; porque: la documentacion no puede nombrar componentes que ya no existen
  - [ ] 1.33 Escenarios Gherkin en `tests/features/h019-us048.feature` con steps en `tests/steps/h019-us048.steps.ts`, cada escenario con `@cubre AC-048.1`: (a) cada nombre `Nebula*` se importa desde el indice de `@nebula/ui`; (b) el nombre viejo ya no se exporta (adversarial); (c) NebulaProvider conserva su nombre — gherkin-gen · fuente: `cucumber.js:1`, plantilla `plans/_TEMPLATE/example.feature`; porque: etapa gherkin bloqueante
  - [ ] 1.34 Verificacion funcional con Playwright sobre la demo (`npm run dev`) en las URL de vista `/` y `/kit` (supuesto — verificar rutas en `apps/demo/src/main.ts`): 1) cargar la vista Kit y ver botones, tarjetas, iconos y graficas renderizados sin errores de consola; 2) abrir un NebulaModal y NebulaDatePicker desde la vista que los usa y comprobar que se muestran; 3) lanzar un toast y verlo en NebulaToastHost — fuente: `apps/demo/src/views/KitView.vue`; porque: el renombrado no tiene diferencia visual y debe comprobarse en navegador
- Conexiones: gherkin-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin (`npx cucumber-js`), `npm test -w @nebula/ui`; mutacion no se exige aqui (no hay logica nueva)
- Criterio de aceptacion: AC-048.1 en cuanto a nombres; grep del paso 1.29 y 1.30 en 0; typecheck verde; ADR 0021 redactado (proposed)
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)

### Increment 2: Densidad, cifras y estados en los 26 (US-048) — cubre spec AC-048.1, AC-048.2, AC-048.3
- Justificacion / fuentes: US-048 en `requerimientos.md:1136`; dependencias US-051, US-053, US-066. Cada paso sigue la fila del componente en la tabla de design.md y el token de densidad de HITO-002 (supuesto — verificar el nombre del token con `grep -n "density" packages/tokens/css/*.css`).
- Pasos:
  - [ ] 2.1 NebulaButton: sustituir alturas y espaciados fijos por los tokens de densidad en `NebulaButton.vue` y garantizar objetivo >= 24x24 px en modo compacto, incluido el boton solo icono; verificacion: prueba `NebulaButton.test.ts` mide la clase/variable de densidad en ambos modos y Playwright mide `getBoundingClientRect` >= 24 px en compacto — fuente: AC-051.2 (`requerimientos.md:1198-1215`), TD-15 (`NButton.vue:53,58` estilos quemados); porque: AC-048.1
  - [ ] 2.2 NebulaIcon: confirmar que `size` no actua como objetivo tactil y que, cuando va dentro de un control, el control aporta los 24 px; sin cambio de estilos si se confirma; registrar «no aplica densidad: motivo» en `docs/catalog/registro-validacion/NebulaIcon.md` — fuente: design.md fila NebulaIcon; porque: AC-048.1 exige determinar la aplicabilidad por componente
  - [ ] 2.3 NebulaLoader: sustituir el tamano fijo 48 (`NLoader.vue:4`) por una variable del token de densidad (supuesto — verificar token) respetando `size` explicito — fuente: design.md fila NebulaLoader; porque: AC-048.1
  - [ ] 2.4 NebulaBadge: tokens de densidad en `.s-sm`/`.s-md` (`NBadge.vue:10`); numeros del slot con `font-variant-numeric: tabular-nums` alineados a la derecha (AC-048.2) — fuente: ADR 0005 (`docs/adr/0005-cifras-tabulares.md`), AC-053.1 (`requerimientos.md:1244-1265`); porque: AC-048.1 y AC-048.2
  - [ ] 2.5 NebulaBadge estados: el `tone` ('success'|'info'|'warning'|'error'|'neutral', `NBadge.vue:5`) pasa a los cuatro tonos con sub-estado del catalogo `docs/catalog/catalogo-subestados.md`; 'neutral' se mapea a un sub-estado informativo (supuesto — verificar, pregunta abierta 2); icono y texto siempre presentes (`NBadge.vue:11`) — fuente: AC-053.2/AC-053.3, `biblia/notas.md:6`, ADR 0006 superado por ADR 0019; porque: AC-048.3
  - [ ] 2.6 NebulaAvatar: tokens de densidad en el tamano base (`NAvatar.vue:5`, TD-05) manteniendo `size` explicito — fuente: design.md fila NebulaAvatar; porque: AC-048.1
  - [ ] 2.7 NebulaAvatarStack: contador `+{{ people.length - max }}` (`NAvatarStack.vue:9`) con `tabular-nums` y alineado a la derecha del grupo; `size` por defecto 30 (`NAvatarStack.vue:3`) derivado del token — fuente: AC-053.1; porque: AC-048.1 y AC-048.2
  - [ ] 2.8 NebulaProgress: alto de 8 px (`NProgress.vue:12`) por token de densidad; estados: `tone` 'primary'|'warning'|'error'|'success' (`NProgress.vue:2`) con sub-estado, icono y texto para warning/error/success, 'primary' como enfasis sin estado (supuesto — verificar, pregunta abierta 2); sin cifra visible: «no aplica cifras» en el registro — fuente: AC-053.2/053.3; porque: AC-048.1, AC-048.3
  - [ ] 2.9 NebulaSkeleton: confirmar que no es objetivo tactil ni muestra estados (`NSkeleton.vue` solo `w`,`h`,`r`, `aria-hidden`); registrar «no aplica» con motivo — fuente: `NSkeleton.vue:2-4`; porque: AC-048.1/048.3 por componente
  - [ ] 2.10 NebulaCard: relleno `padded` y espaciado de `g-head`/`g-body` por tokens de densidad — fuente: `NCard.vue:3-12`; porque: AC-048.1
  - [ ] 2.11 NebulaField: alto del control y espaciados (TD-05 `NField.vue:77`) por tokens; estado de error/ayuda como sub-estado de tono con icono y texto (supuesto — verificar leyendo el archivo) — fuente: TD-05, AC-053.2; porque: AC-048.1, AC-048.3
  - [ ] 2.12 NebulaSelect: `min-height` de control y de cada opcion (TD-05 `NSelect.vue:84`) por tokens, opcion >= 24 px en compacto — fuente: AC-051.2; porque: AC-048.1
  - [ ] 2.13 NebulaDatePicker: celdas `.d` de 38x38 (`NDatePicker.vue:100`) por tokens, minimo 24x24 en compacto; numeros de dia con `tabular-nums` — fuente: AC-051.2, AC-053.1; porque: AC-048.1, AC-048.2
  - [ ] 2.14 NebulaObjectPicker: filas, chips y boton quitar (TD-05 `NObjectPicker.vue:67-70`) por tokens; boton quitar >= 24x24 en compacto — fuente: AC-051.2; porque: AC-048.1
  - [ ] 2.15 NebulaSwitch, NebulaCheckbox y NebulaSegmented: un paso por componente en la implementacion (2.15a NebulaSwitch pista y pulgar `NSwitch.vue:13-18`; 2.15b NebulaCheckbox caja `NCheckbox.vue:15`; 2.15c NebulaSegmented segmentos `NSegmented.vue:18-19`) con tokens de densidad y area tactil >= 24 px — fuente: TD-05; porque: AC-048.1
  - [ ] 2.16 NebulaModal: relleno y botones de cabecera por tokens (`NModal.vue`) — fuente: TD-22, TD-05; porque: AC-048.1
  - [ ] 2.17 NebulaModal: quitar `v-if="modelValue || true"` (`NModal.vue:51`) — fuente: TD-12; porque: defecto latente que impediria probar el cierre del modal
  - [ ] 2.18 NebulaFloatingBar: alto y relleno de la barra por tokens (`FloatingBar.vue:7`) — fuente: design.md; porque: AC-048.1
  - [ ] 2.19 NebulaGlassMenu: alto de item por tokens (TD-05 `GlassMenu.vue:55,57`), color quemado de `GlassMenu.vue:60` por variable (TD-15) — fuente: TD-05, TD-15; porque: AC-048.1 y regla de tokens
  - [ ] 2.20 NebulaToastHost: relleno por tokens (TD-05 `ToastHost.vue:30`); estados: `t.tone` (`ToastHost.vue:11`) a los cuatro tonos con sub-estado, icono y texto — fuente: AC-053.2/053.3; porque: AC-048.1, AC-048.3
  - [ ] 2.21 NebulaTooltipHost: confirmar que no es objetivo tactil (`TooltipHost.vue:7`, `pointer-events: none`), registrar «no aplica» con motivo — fuente: `TooltipHost.vue`; porque: aplicabilidad por componente
  - [ ] 2.22 NebulaProvider: verificar que expone el modo de densidad (supuesto — verificar con HITO-002) y que `data-density` o equivalente llega a todos los hijos; sin cambio si ya lo hace; quitar los comentarios de `NebulaProvider.vue:6-7` (TD-30) — fuente: `NebulaProvider.vue`, TD-30; porque: AC-048.1
  - [ ] 2.23 NebulaAreaChart: alto y rellenos por token; valores del tooltip (`AreaChart.vue:47`) con `tabular-nums` y alineados a la derecha; color de serie por variable — fuente: AC-053.1, TD-15 (`AreaChart.vue:59`); porque: AC-048.1, AC-048.2
  - [ ] 2.24 NebulaBarChart: `height` por defecto 190 (`BarChart.vue:8`) por token; valores del `title` de cada barra tabulares; color quemado `BarChart.vue:26` por variable — fuente: TD-15; porque: AC-048.1, AC-048.2
  - [ ] 2.25 NebulaDonutChart: `size` por defecto 170 (`DonutChart.vue:12`) por token; leyenda con valores tabulares a la derecha; color `DonutChart.vue:30` por variable — fuente: TD-15; porque: AC-048.1, AC-048.2
  - [ ] 2.26 NebulaSparkline: 88x32 fijo por token; `tone` 'up'|'down' (`Sparkline.vue:3`) a tonos exito/error con icono y texto accesible (supuesto — verificar, pregunta abierta 3); sin cifras: «no aplica» — fuente: AC-053.2; porque: AC-048.1, AC-048.3
  - [ ] 2.27 Escenarios Gherkin `tests/features/h019-us048b.feature` con `@cubre AC-048.1`, `@cubre AC-048.2`, `@cubre AC-048.3`: (a) modo compacto reduce la altura de NebulaButton y NebulaSelect; (b) objetivo tactil >= 24 px en compacto; (c) cifra tabular en NebulaDatePicker y NebulaDonutChart; (d) tone 'neutral' ya no se acepta como estado; (e) un estado se distingue por icono y texto sin depender del color — gherkin-gen · fuente: AC-048.x; porque: etapa gherkin
  - [ ] 2.28 Pruebas por componente de este increment: un archivo `packages/ui/tests/Nebula<Nombre>.test.ts` por componente de los 26 (happy-dom, @vue/test-utils): modo compacto y comodo, objetivo tactil, tabular-nums donde aplica, tonos/sub-estados donde aplica; adversarial primero, happy path al final — test-gen · fuente: ADR 0012 (`docs/adr/0012-umbrales-de-calidad-y-pipeline.md`), notas.md:7; porque: ningun componente sin probar
  - [ ] 2.29 Auditoria de contraste: Playwright + `@axe-core/playwright` sobre Histoire en comodo y compacto confirma contraste 4.5:1 en texto y 3:1 en controles/iconos de las historias de los 26 (AC-055.2); registrar resultados — fuente: AC-055.2 (`requerimientos.md:1288-1309`); porque: la densidad cambia tamanos y puede romper contraste
  - [ ] 2.30 doc-check: actualizar docs del flujo con docs-rewrite (`docs/catalog/ui-components.md`, `docs/catalog/design-tokens.md` si cambian tokens) — fuente: docs-rewrite; porque: el catalogo describe estos componentes
- Conexiones: gherkin-gen, test-gen, docs-rewrite
- Pipeline del increment: `npm run typecheck`, theme-check (sin colores/radios/sombras quemados), gherkin, `npm test -w @nebula/ui`, `npx cucumber-js`
- Criterio de aceptacion: AC-048.1, AC-048.2, AC-048.3 verificables y verdes; theme-check en verde; registros de validacion por componente
- Verificacion funcional: Playwright sobre Histoire (HITO-003) o la demo: 1) alternar densidad comoda/compacta y comprobar menor altura de NebulaSelect; 2) `getBoundingClientRect` de un NebulaButton solo icono >= 24x24 en compacto; 3) abrir NebulaDatePicker y ver dias alineados con tabular; 4) mostrar un NebulaBadge de cada tono y verificar icono + texto
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)

### Increment 3: Textos, pruebas, documentacion y requisitos comunes de los 26 (US-049) — cubre spec AC-049.1, AC-049.2, AC-049.3
- Justificacion / fuentes: US-049 en `requerimientos.md:1157`; dependencias US-052 (diccionario), US-054 (catalogo), US-056 (umbrales). Supuesto — verificar: claves del diccionario y API de acceso definidas por HITO-002 (`grep -rn "dictionary\|useTexts\|i18n" packages/ui/src`).
- Pasos:
  - [ ] 3.1 NebulaLoader: reemplazar `label: 'Cargando'` (`NLoader.vue:4`) por la clave del diccionario con es por defecto y en incluido — fuente: AC-052.1 (`requerimientos.md:1222-1243`), ADR 0008; porque: AC-049.1
  - [ ] 3.2 NebulaProgress: `aria-label` 'Progreso' (`NProgress.vue:6`) a diccionario — fuente: AC-052.1; porque: AC-049.1
  - [ ] 3.3 NebulaToastHost: 'Notificaciones' (`:9`) y 'Cerrar notificación' (`:14`) a diccionario — fuente: AC-052.1, TD-01; porque: AC-049.1
  - [ ] 3.4 NebulaFloatingBar: 'Acciones sobre la selección' (`FloatingBar.vue:7`) a diccionario — fuente: AC-052.1; porque: AC-049.1
  - [ ] 3.5 NebulaModal: 'Cerrar ventana' (`NModal.vue:57`) a diccionario — fuente: AC-052.1; porque: AC-049.1
  - [ ] 3.6 NebulaObjectPicker: 'Sin selección' (`:32`), 'Buscar…' y 'Buscar en la lista' (`:40`), 'Sin coincidencias para «q».' con interpolacion (`:48`), 'Cancelar' y 'Aplicar selección' (`:52`), 'Quitar …' (`:31`) a diccionario — fuente: AC-052.1, TD-01; porque: AC-049.1
  - [ ] 3.7 NebulaSelect: 'Seleccionar…' (`NSelect.vue:48`) y cualquier otro texto de `NSelect.vue:55` a diccionario — fuente: AC-052.1, TD-20; porque: AC-049.1
  - [ ] 3.8 NebulaDatePicker textos: 'Calendario' (`:67`), 'Mes anterior' (`:69`), 'Mes siguiente' (`:71`), 'Hoy' y el boton limpiar (`:80`) a diccionario — fuente: AC-052.1; porque: AC-049.1
  - [ ] 3.9 NebulaDatePicker formato: sustituir `'es-MX'` fijo (`NDatePicker.vue:21-22`) por el formato regional de HITO-002 (es-MX/en-US/en-CA; AC-070) — fuente: `requerimientos.md:1617-1640` (US-070), TD-01; porque: el idioma y el formato no pueden estar fijos
  - [ ] 3.10 NebulaField: textos de `NField.vue:38` (TD-01) a diccionario (supuesto — verificar al leer el archivo) — fuente: TD-01; porque: AC-049.1
  - [ ] 3.11 NebulaAreaChart: `aria-label` 'Gráfica de … y …' (`AreaChart.vue:30`) a diccionario con lista de series interpolada — fuente: AC-052.1; porque: AC-049.1
  - [ ] 3.12 NebulaBarChart: `aria-label` 'Barras: … y …' (`BarChart.vue:8`) a diccionario — fuente: AC-052.1; porque: AC-049.1
  - [ ] 3.13 NebulaDonutChart: 'Distribución: ' (`DonutChart.vue:12`) a diccionario — fuente: AC-052.1; porque: AC-049.1
  - [ ] 3.14 Barrido de textos restantes: `grep -rnE "aria-label=\"[A-Za-zÁ-ú]|placeholder=\"|title=\"|'[A-ZÁ-Ú][a-zá-ú]+ " packages/ui/src` no debe encontrar texto fijo en los 26; los textos del dominio (`name`, `menu.title`, `tip.text`) los aporta el llamador (AC-052.2) — fuente: AC-052.1, AC-052.2; porque: no dejar textos sin traducir
  - [ ] 3.15 Pruebas de los 26: completar `packages/ui/tests/Nebula<Nombre>.test.ts` (uno por cada componente de design.md) con props, emits, slots, ARIA, teclado, ES/EN y presentacion; cobertura por archivo 80 % — test-gen · fuente: AC-049.2, notas.md:7; porque: AC-049.2 sin exencion de presentacion/UI
  - [ ] 3.16 Pruebas de singletons: `packages/ui/tests/stores.test.ts` y pruebas de `NebulaToastHost`/`NebulaGlassMenu`/`NebulaTooltipHost` aisladas por reset de modulo — test-gen · fuente: `packages/ui/src/stores/toasts.ts`, `menu.ts`, `utils/tooltip.ts`; porque: evitan estado compartido entre archivos en paralelo
  - [ ] 3.17 Ampliar `stryker-config.json` (`mutate`, hoy `:4-7`) para incluir `packages/ui/src/components/**/*.vue` y `packages/ui/src/charts/**/*.vue` si HITO-003 no lo hizo; supuesto — verificar con `grep -n "mutate" -A6 stryker-config.json` — fuente: `stryker-config.json:4-7`, ADR 0012; porque: sin esto la mutacion de AC-049.2 no cubre los 26
  - [ ] 3.18 Auditoria de accesibilidad de los 26: `@axe-core/playwright` sobre las 26 historias de Histoire (sin violaciones serias), mas revision manual con lector de pantalla (NVDA o VoiceOver) de al menos NebulaModal, NebulaDatePicker, NebulaSelect, NebulaObjectPicker, NebulaToastHost y NebulaGlassMenu; resultados en `docs/catalog/registro-validacion/<componente>.md` — fuente: AC-055.1, AC-055.3, TD-20; porque: foco visible, teclado, etiqueta accesible y movimiento reducido por componente
  - [ ] 3.19 Presupuesto de peso por punto de entrada (US-057): `npm run build:lib` y medir el peso de cada entrada de los 26 contra el presupuesto de HITO-003; registrar en el registro de validacion (`requerimientos.md:1334-1360`); supuesto — verificar el formato del presupuesto definido por HITO-003 — fuente: US-057, ADR 0014; porque: importar un componente no debe engordar la aplicacion
  - [ ] 3.20 Catalogo Histoire: una historia por componente en `packages/ui/src/stories/<Nombre>.story.vue` (ruta segun HITO-003; supuesto — verificar con `ls packages/ui` tras HITO-003) con cada estado en claro y oscuro — fuente: AC-054.1; porque: AC-049.3
  - [ ] 3.21 Matriz de capturas Playwright por componente: claro/oscuro x comodo/compacto x movimiento reducido (8 capturas por estado), prueba `packages/ui/tests/visual/<Nombre>.spec.ts`; las referencias solo se generan en CI — fuente: AC-054.2, AC-054.3 (`requerimientos.md:1267-1286`), notas.md; porque: AC-049.3
  - [ ] 3.22 Ejecutar cobertura y mutacion sobre los 26: `npm test -w @nebula/ui -- --coverage` y `npx stryker run stryker-config.json`; ambos con umbrales 80/60; supuesto — verificar flags con la version instalada de Vitest (`--coverage.thresholds.perFile`) — fuente: AC-049.2, ADR 0012, `stryker-config.json:14-18`; porque: evidencia de AC-049.2 y AC-056.3
  - [ ] 3.23 Registrar el resultado de cada componente en `docs/catalog/registro-validacion/<Nombre>.md` contra `docs/catalog/checklist-validacion-componentes.md` (26 registros); si un componente no pasa, no se acepta (AC-066.3) — fuente: AC-066.2/066.3; porque: los 26 pasan por el mismo checklist
  - [ ] 3.24 Escenarios Gherkin `tests/features/h019-us049.feature` con `@cubre AC-049.1`, `@cubre AC-049.2`, `@cubre AC-049.3`: (a) cambiar el diccionario a ingles cambia 'Cargando' a 'Loading' sin tocar el componente; (b) un texto del dominio no sale del diccionario; (c) fecha en en-US vs es-MX; (d) cada componente tiene historia y matriz de capturas — gherkin-gen · fuente: AC-049.x; porque: etapa gherkin
  - [ ] 3.25 doc-check con docs-rewrite sobre `docs/catalog/ui-components.md` y `docs/catalog/quality-pipeline.md` — fuente: docs-rewrite; porque: catalogo vigente
- Conexiones: gherkin-gen, test-gen, docs-rewrite
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin, `npm test -w @nebula/ui`, `npx cucumber-js`, `npx stryker run stryker-config.json`
- Criterio de aceptacion: AC-049.1, AC-049.2, AC-049.3 verificables y verdes; AC-056.3 y AC-055.5 quedan cumplidos para los 26 (evidencia en el registro)
- Verificacion funcional: Playwright sobre Histoire o la demo: 1) cambiar idioma a ingles y ver 'Loading' en NebulaLoader y 'Today' en NebulaDatePicker; 2) abrir NebulaModal con teclado (Tab, Escape) y verificar foco visible; 3) activar movimiento reducido y comprobar que NebulaProgress no anima; 4) abrir la historia de cada componente y comprobar claro/oscuro
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)

### Increment 4 (ultimo): QA Increment - cubre spec AC-048.1, AC-048.2, AC-048.3, AC-049.1, AC-049.2, AC-049.3
- Justificacion / fuentes: ultimo increment obligatorio de `/bossdream-plan`; QA profundo con `bossdream.json:68-70` (`qa.mode: costoso`).
- Pasos:
  - [ ] 4.1 Ejecutar la skill `bossdream-core:qa-increment` (la invoca el agente en `/bossdream-implement`): inventario de pruebas, QA Manager, `bossdream-core:qa-run` en modo costoso (casos obligatorios uno por uno), Test Critic, re-verificacion — fuente: skills bossdream-core:qa-increment y bossdream-core:qa-run; porque: cierre de calidad del hito
  - [ ] 4.2 Flujos multi-componente con `bossdream-core:flow-test-gen`: (a) NebulaObjectPicker abre NebulaModal, busca, aplica y cierra; (b) NebulaDatePicker abre, navega meses, elige hoy, limpia; (c) toast se emite, aparece en NebulaToastHost y se cierra; (d) menu contextual (`openMenu`, `NebulaGlassMenu`) y cierre con Escape; (e) cambio de diccionario y densidad en NebulaProvider con varios hijos — fuente: ciclo all-transitions de flow-test-gen; porque: son flujos entre componentes
  - [ ] 4.3 PRUEBAS SIMULTANEAS OBLIGATORIAS: el Test Inventory marca por caso si es paralelizable. Se ejecutan en simultaneo, dentro de cada ejecutor (Vitest `fileParallelism`, Playwright con varios workers, Stryker con `concurrency`), unitarias, Gherkin, accesibilidad, regresion visual y mutacion por archivo independiente; `qa-run` en modo costoso sigue recorriendo los casos obligatorios uno por uno y ninguno se omite. Se serializan con motivo escrito: pruebas sobre `stores/toasts.ts`, `stores/menu.ts`, `utils/tooltip.ts` (singletons de modulo), `stores/theme.ts` (localStorage) y el cierre de cobertura global — fuente: instruccion del usuario en `/bossdream-plan`; porque: se esta probando la capacidad de multitesting simultaneo
  - [ ] 4.4 El Reporte de Desarrollo incluye la tabla «paralelo / serial / motivo» con tiempos de cada tanda — fuente: misma instruccion; porque: evidencia de que el multitesting funciono
- Conexiones: `bossdream-core:qa-increment`, `bossdream-core:qa-run`, `bossdream-core:flow-test-gen`, `bossdream-qa-planner`, `bossdream-qa-auditor`
- Pipeline del increment: `test-checks` en verde con veredicto `QA VERDICT: ACCEPTED`
- Criterio de aceptacion: veredicto ACCEPTED sin razones abiertas y reporte con la tabla paralelo/serial; ninguna prueba paralelizable corrida en serie sin justificacion
- Verificacion funcional: la ejecuta `qa-run` con Playwright sobre Histoire y la demo
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)
