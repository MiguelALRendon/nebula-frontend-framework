# Design — HITO-019 Actualización de los 26 existentes

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-010 (US-048, US-049).

## Contexto

Lleva los 26 existentes a la definicion de terminado completa. El hito no crea componentes: renombra, retoca estilos, mueve textos al diccionario, agrega pruebas y documenta. Estado verificado: `packages/ui/src/index.ts` exporta 22 componentes y 4 graficas (grep `export { default as`); solo `NebulaProvider` tiene prefijo; `packages/ui/tests/` tiene `components.test.ts` y `stores.test.ts`; `apps/demo/src` importa los nombres actuales (conteo grep: NButton 151, NCard 113, NIcon 94, NBadge 69, NField 27, NSelect 18, NAvatar 16, NModal 15, NProgress 14, NSkeleton 13, NSegmented 13, NLoader 12, NCheckbox 12, NSwitch 10, FloatingBar 8, NObjectPicker 7, BarChart 7, DonutChart 6, AreaChart 6, TooltipHost 5, ToastHost 5, NDatePicker 5, GlassMenu 5, Sparkline 4, NAvatarStack 4; incluye usos en packages/ui/src).

## Tabla exacta de los 25 renombres

| # | Actual (archivo) | Nuevo (archivo) |
|---|---|---|
| 1 | NButton (`components/NButton.vue`) | NebulaButton (`components/NebulaButton.vue`) |
| 2 | NIcon | NebulaIcon |
| 3 | NLoader | NebulaLoader |
| 4 | NBadge | NebulaBadge |
| 5 | NAvatar | NebulaAvatar |
| 6 | NAvatarStack | NebulaAvatarStack |
| 7 | NProgress | NebulaProgress |
| 8 | NSkeleton | NebulaSkeleton |
| 9 | NCard | NebulaCard |
| 10 | NField | NebulaField |
| 11 | NSelect | NebulaSelect |
| 12 | NDatePicker | NebulaDatePicker |
| 13 | NObjectPicker | NebulaObjectPicker |
| 14 | NSwitch | NebulaSwitch |
| 15 | NCheckbox | NebulaCheckbox |
| 16 | NSegmented | NebulaSegmented |
| 17 | NModal | NebulaModal |
| 18 | FloatingBar | NebulaFloatingBar |
| 19 | GlassMenu | NebulaGlassMenu |
| 20 | ToastHost | NebulaToastHost |
| 21 | TooltipHost | NebulaTooltipHost |
| 22 | AreaChart (`charts/AreaChart.vue`) | NebulaAreaChart (`charts/NebulaAreaChart.vue`) |
| 23 | BarChart | NebulaBarChart |
| 24 | DonutChart | NebulaDonutChart |
| 25 | Sparkline | NebulaSparkline |

`NebulaProvider` (`components/NebulaProvider.vue`, `index.ts:6`) ya tiene prefijo y no se renombra: los «22 componentes» son 21 por renombrar mas NebulaProvider. Los tipos `Opt as SelectOption` y `PickItem` (`index.ts:49-50`) siguen exportandose; solo cambia la ruta de importacion. Las gráficas se quedan en `packages/ui/src/charts/` (decision de este hito; supuesto — verificar que HITO-014 no las movio de directorio).

No hay colision con HITO-014: su design.md fija que NO crea `NebulaBarChart` (crea NebulaStackedBarChart, NebulaHorizontalBarChart y NebulaComboChart); el nombre lo asigna este hito. El paso 1.3 solo lo confirma con grep antes de mover.

## Alcance del renombrado fuera de `src`

Contratos de HITO-002 y HITO-003 y artefactos de hitos previos que llevan el nombre viejo y se renombran en el increment 1: historias junto al componente (`<Nombre>.story.vue`, con `<Story id>` y `<Variant id>` en minusculas), `packages/ui/e2e/<Nombre>.*.spec.ts` y fixtures, claves de `perf-entries.json` y `perf-budget.json`, pruebas `packages/ui/tests/<Nombre>.test.ts` (p. ej. NButton, NDatePicker, NObjectPicker), `tests/features/` y `tests/steps/`, `docs/catalog/registro-validacion/<Nombre>.md` y `docs/catalog/baseline-calidad.md`. Las clases CSS (`.n-icon`, `.n-num`) y las claves del diccionario (`nebula.<componente>.<texto>`) no son nombres de componente y no cambian.

## Pendientes heredados de hitos previos

| Origen | Pendiente | Decision (paso) |
|---|---|---|
| HITO-012, HITO-008 | X de NModal «Cerrar ventana», tambien dentro de NebulaConfirm, NebulaPrompt, NebulaTreeSelect y NebulaSortableList | Se paga (3.5) |
| HITO-006 | Conservar `id`/`describedBy`/`invalid` en NField, NSelect, NDatePicker | Se paga (1.13-1.15, 2.12a, 2.13a, 2.13b) |
| HITO-006 | TD-10, pagada solo en parte; migracion de NField a NebulaFormField | Parcial: solo `aria-describedby` propio en NSelect/NDatePicker (2.13b). Rechazado unificar el bloque label/control/mensaje: ningun AC lo pide y cambia el DOM y la API; NField coexiste |
| HITO-013, HITO-005 | TD-09, refactor interno de NSelect/NDatePicker | Se paga (2.12a, 2.13a), supuesto — verificar |
| HITO-013 | TD-22, separar NModal (HITO-013 no lo separa) | Rechazado: ningun AC lo pide, rompe API y NebulaWindowManager cubre las ventanas flotantes; queda abierta (supuesto — verificar) |
| HITO-013 | TD-12 `|| true` | Se paga (2.17) |
| HITO-013, HITO-014 | TD-11, breakpoints 720/640 y constantes de graficas | Se paga (2.20a, 2.22a), supuesto — verificar |
| HITO-003, HITO-001 | TD-15, estilos quemados en `.vue` existentes | Se paga en el increment 1 (1.31a): sin ello `theme-check-vue` falla en cuanto se renombra |
| HITO-014 | Refactor de las cuatro graficas existentes (TD-16) | Se paga (2.22a) |
| HITO-015 | Migracion de la demo a NebulaStat y resto de TD-24 | Se paga (3.14a), supuesto — verificar |
| HITO-002 | Formatos de las demas vistas de la demo | Se paga (3.14b) |
| HITO-016 | NebulaKbd dentro de NebulaHotkeysHelp | Se paga (2.26a), supuesto — verificar |
| HITO-020 | TD-19, `any` en API publica | Se paga la parte de la libreria (1.31b); la demo no es API publica |
| HITO-004 | NDatePicker sobre el calendario compartido | Rechazado: ningun AC lo pide y cambiaria teclado y DOM de un componente estable |
| HITO-005 | TD-23, NObjectPicker (acentos, modelo semidominio) | Rechazado: cambio de comportamiento sin AC; queda abierta |
| HITO-012, HITO-018 | Migrar NBadge a NebulaTag; GlassMenu/menu.ts a la paleta | Rechazado: coexisten, componentes con distinto proposito |
| HITO-003 | TD-30, activar Prettier | Rechazado: reformatea todo el repo sin AC; solo se quitan comentarios (supuesto — verificar) |

## Riesgos y supuestos

- Decision del usuario (`biblia/notas.md:6`): renombrado obligatorio, sin alias; la biblia manda. Nada se publico aun (HITO-020), asi que el unico consumidor es la demo; por eso no hay alias deprecados.
- El ADR 0009 (`docs/adr/0009-api-publica-y-versionado-semantico.md:16,21,31`) declara los nombres de componentes API publica y exige deprecar antes de eliminar; no fija un prefijo. El renombrado sin alias contradice esa regla de deprecacion: lo resuelve el ADR 0021 (status proposed hasta aprobacion del usuario), no se edita el 0009.
- Los planes de HITO-004 a HITO-018 citan `NButton.vue` como patron y HITO-004 compone `./NCheckbox.vue` en NebulaCheckboxGroup. Tras sus cierres el codigo importa esos archivos; el paso 1.29 los reencuentra con grep sobre el codigo real y no sobre los planes.
- Cuatro tonos y 24 px: fuente biblia US-051 AC-051.2 (`requerimientos.md:1198-1215`; AC-051.4: los 44 px no son requisito) y `biblia/notas.md:6`. El ADR 0004 se cita solo para el mecanismo `--density` y esta superado en 44 px; lo reemplaza el ADR 0019 de HITO-001. El ADR 0006 (cinco tonos) esta superado por el ADR 0019.
- Tokens, textos, formato, estados y cifras: se consumen tal como los fija la seccion «API publica que exporta este hito» del design.md de HITO-002 (`data-density`, `--h-control*`, `--h-row`, `--sp-2..6`, `--tap`; `useI18n().t`, claves `nebula.<componente>.<texto>`; `formatDate`/`formatNumber`/`formatMoney`; `resolveStatus`; `.n-num`).
- HITO-002 ya migro como pilotos los textos de NDatePicker y NObjectPicker, el `es-MX` de NDatePicker y el boton de chip de 20 px: aqui solo se verifican y se completan residuos. Las columnas «linea» de la tabla describen el codigo de hoy (2026-12-02); al implementar se reubica con grep.
- Supuesto — verificar: HITO-001 cerrado y checklist aprobado (AC-066.2); si no, detener. El resultado por componente se registra en `docs/catalog/registro-validacion/<componente>.md`.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Renombrado | Los 25 al prefijo Nebula, sin alias, en el primer increment, con importaciones de `packages/ui/src`, `packages/ui/tests` y `apps/demo/src` en el mismo cambio | Alias `N*` deprecados (nada publicado; solo agrega deuda); no renombrar (contradice la biblia, notas.md:6) | ADR 0021 (nuevo): redactar `docs/adr/0021-renombrado-prefijo-nebula-sin-alias.md` con la plantilla `docs/adr/0000-template.md`, status proposed |
| Orden | Renombrar antes de densidad y cifras; pruebas de humo antes del renombrado (TD-02 pide red de seguridad; TD-04 pide pruebas de humo previas) | Renombrar sin red (el renombrado no tendria deteccion de roturas) | sin ADR |
| Momento | HITO-019 | Adelantarlo a HITO-002 (obliga a reabrir el orden de hitos confirmado) | sin ADR |
| NField vs NebulaFormField (HITO-006) | Coexistir: NebulaField sigue como campo de texto; HITO-006 decidio coexistir (design.md de HITO-006) | Fusionar (rompe API en este hito) | sin ADR |
| NModal vs NebulaDialog/NebulaFloatingWindow (TD-22) | Solo renombrar a NebulaModal; la separacion la decide HITO-013 | Separar aqui (fuera de alcance) | sin ADR |
| NObjectPicker/NSelect vs componentes de HITO-004/005/008 | Renombrar y coexistir; no sustituir | Sustituir (cambio de API no pedido) | sin ADR |

## Requisitos comunes por componente

US-051 densidad (`aplica` = alturas/espaciados via token de densidad de HITO-002 y objetivo tactil >= 24x24 px, AC-051.2), US-052 textos, US-053 cifras tabulares a la derecha y/o estados sobre cuatro tonos con sub-estado, US-054 catalogo y matriz de capturas (claro/oscuro x comodo/compacto x movimiento reducido), US-055 a11y (contraste 4.5:1 texto y 3:1 controles/iconos, foco, teclado, lector de pantalla), US-057 presupuesto de peso por punto de entrada, US-060 iconos Lucide, US-070 formato regional. US-054, US-055 y US-057 aplican a los 26; en la tabla se lista lo que cambia por componente.

| Componente | US-051 densidad | US-052 textos | US-053 cifras / estados | US-060 iconos | US-070 regional |
|---|---|---|---|---|---|
| NebulaButton | aplica: alturas por boton y `size` | no aplica: texto por slot y `label` (`NButton.vue:32`) | no aplica: variantes no son estados de negocio | aplica: `icon` via NebulaIcon | no aplica: sin fechas ni numeros |
| NebulaIcon | no aplica: tamano por prop `size`, no es objetivo tactil | no aplica: sin texto | no aplica | aplica: punto de entrada de iconos (HITO-002 migra a @lucide/vue) | no aplica |
| NebulaLoader | aplica: `size` por defecto 48 (`NLoader.vue:4`) | aplica: `label` por defecto 'Cargando' (`NLoader.vue:4`) | no aplica: no muestra cifras ni estados | no aplica: SVG propio | no aplica |
| NebulaBadge | aplica: alturas `s-sm`/`s-md` (`NBadge.vue:10`) | no aplica: texto por slot | aplica estados: `tone` admite 'neutral' (`NBadge.vue:5`), que no es uno de los cuatro tonos; cifras: tabulares si el slot es numero | aplica: icono por tono (`NBadge.vue:11`) | no aplica |
| NebulaAvatar | aplica: tamano `--s` por prop (`NAvatar.vue:5`) | no aplica: `name` es dato de dominio | no aplica | no aplica | no aplica |
| NebulaAvatarStack | aplica: `size` por defecto 30 (`NAvatarStack.vue:3`) | no aplica | aplica cifras: contador `+{{ people.length - max }}` (`NAvatarStack.vue:9`) tabular | no aplica | no aplica |
| NebulaProgress | aplica: alto fijo 8 px (`NProgress.vue:12`) | aplica: `aria-label` por defecto 'Progreso' (`NProgress.vue:6`) | aplica estados: `tone` primary/warning/error/success (`NProgress.vue:2`); cifras: no aplica: no pinta el valor, solo `aria-valuenow` | no aplica | no aplica |
| NebulaSkeleton | no aplica: dimensiones por props `w`,`h`,`r` | no aplica: `aria-hidden` | no aplica | no aplica | no aplica |
| NebulaCard | aplica: relleno `padded` y espaciado | no aplica: `title` por prop | no aplica | no aplica | no aplica |
| NebulaField | aplica: alto de control y espaciado (TD-05 `NField.vue:77`) | aplica: ' (obligatorio)' solo para lector de pantalla (`NField.vue:38`) | aplica estados: error y exito ya llevan icono y texto (`NField.vue:47-52`), se mapean a sub-estado; cifras: `type="number"` tabular a la derecha | aplica: icono de estado | no aplica |
| NebulaSelect | aplica: `min-height` del control y opciones (TD-05 `NSelect.vue:84`) | aplica: 'Seleccionar…' (`NSelect.vue:48`) | no aplica: sin cifras ni estados | aplica: `icon` por opcion | no aplica |
| NebulaDatePicker | aplica: celdas `.d` fijas 38x38 (`NDatePicker.vue:100`) | aplica: 'Calendario' (`:67`), 'Mes anterior' (`:69`), 'Mes siguiente' (`:71`), 'Hoy' (`:80`) | aplica cifras: numeros de dia tabulares | aplica: botones de mes | aplica: `es-MX` fijo (`:21-22`); toma el formato de HITO-002 |
| NebulaObjectPicker | aplica: filas y chips (TD-05 `NObjectPicker.vue:67-70`) | aplica: 'Sin selección' (`:32`), 'Buscar…' y 'Buscar en la lista' (`:40`), 'Sin coincidencias para «q».' (`:48`), 'Cancelar' y 'Aplicar selección' (`:52`), 'Quitar …' (`:31`) | no aplica | aplica: busqueda | no aplica |
| NebulaSwitch | aplica: pista del interruptor (TD-05 `NSwitch.vue:13-18`) | no aplica: `label` por prop | no aplica | no aplica | no aplica |
| NebulaCheckbox | aplica (TD-05 `NCheckbox.vue:15`) | no aplica: `label` por prop | no aplica | aplica: marca/indeterminado | no aplica |
| NebulaSegmented | aplica (TD-05 `NSegmented.vue:18-19`) | no aplica: opciones por prop | no aplica | no aplica | no aplica |
| NebulaModal | aplica: relleno y botones | aplica: 'Cerrar ventana' (`NModal.vue:57`) | no aplica | aplica: boton cerrar | no aplica |
| NebulaFloatingBar | aplica: alto de barra | aplica: 'Acciones sobre la selección' (`FloatingBar.vue:7`) | no aplica | no aplica | no aplica |
| NebulaGlassMenu | aplica: alto de elementos (TD-05 `GlassMenu.vue:55,57`) | aplica: nombre accesible por defecto 'Menú' (`GlassMenu.vue:38`); `menu.title` es dato del llamador | no aplica | aplica: iconos de item | no aplica |
| NebulaToastHost | aplica: relleno (TD-05 `ToastHost.vue:30`) | aplica: 'Notificaciones' (`:9`) y 'Cerrar notificación' (`:14`) | aplica estados: `t.tone` (`ToastHost.vue:11`) a cuatro tonos con sub-estado, icono y texto | aplica | no aplica |
| NebulaTooltipHost | no aplica: no es un objetivo tactil | no aplica: texto del llamador (`tip.text`) | no aplica | no aplica | no aplica |
| NebulaProvider | aplica: expone el modo de densidad si HITO-002 lo ancla aqui (supuesto — verificar) | aplica: expone el diccionario si HITO-002 lo ancla aqui (supuesto — verificar) | no aplica | no aplica | aplica: expone formato regional si HITO-002 lo ancla aqui (supuesto — verificar) |
| NebulaAreaChart | aplica: alto y rellenos | aplica: `aria-label` 'Gráfica de … y …' (`AreaChart.vue:30`) | aplica cifras: tooltip de valores (`:47`) tabular | no aplica | aplica: formato de numeros |
| NebulaBarChart | aplica: `height` por defecto 190 (`BarChart.vue:8`) | aplica: 'Barras: … y …' (`:8`) | aplica cifras: valores en `title` de barra (`:11`) | no aplica | aplica |
| NebulaDonutChart | aplica: `size` por defecto 170 (`DonutChart.vue:12`) | aplica: 'Distribución: ' (`:12`) | aplica cifras: leyenda con valores | no aplica | aplica |
| NebulaSparkline | aplica: 88x32 fijo (`Sparkline.vue` `.sp`) | no aplica: `aria-hidden` | aplica estados: `tone` 'up'/'down' (`Sparkline.vue:3`) a tonos con icono y texto; cifras: no aplica: no muestra numeros | no aplica | no aplica |

US-054 (catalogo y capturas), US-055 (a11y) y US-057 (presupuesto) aplican a las 26 filas: se resuelven por pasos transversales, no por fila.

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es fuente de verdad visual y no se modifica (CLAUDE.md). Los px fijos citados arriba (TD-05) se sustituyen por tokens.
- Cada componente se valida contra `docs/catalog/checklist-validacion-componentes.md` y su resultado se registra en `docs/catalog/registro-validacion/<componente>.md`. Supuesto — verificar: HITO-001 cerrado y checklist aprobado (AC-066.2); si no, detener.
- Sin comentarios nuevos y quitando los existentes que la regla `.claude/rules/comentarios.md` prohibe (TD-30: `NModal.vue:6,35`, `NLoader.vue:2-3`, `NebulaProvider.vue:6-7`, `NButton.vue:12`).
- Reglas comprobadas en ensayo (`biblia/notas.md`): en `.vue`, sin `defineModel`/`defineExpose`, `defineEmits` con tipos y asignado a una constante (hoy no lo cumplen NSwitch, NCheckbox y NSegmented: pasos 1.17-1.19), `useI18n()` en el nivel superior; Stryker usa el ignorer `vue-macros` de HITO-002.

## Pipeline por increment

build=`npm run typecheck`, theme-check, `theme-check-vue` (`node scripts/check-vue-styles.mjs --base <base>`), gherkin, unit=`npm test -w @nebula/ui`, bdd=`npx cucumber-js`, mutation=`npx stryker run stryker-config.json` (`pipeline.json`); `npm run check:changed -w @nebula/ui -- --base <base>` impone 80/60 por archivo desde el increment 3. `<base>` es el commit anotado en el paso 1.0. La etapa e2e esta deshabilitada: la verificacion funcional con Playwright se hace sobre Histoire en `/__sandbox.html?storyId=&variantId=` o sobre la demo. Contratos de HITO-003: historia junto al componente, specs en `packages/ui/e2e/` (no existen `tests/visual/` ni `src/stories/`), matriz de 8 con `buildMatrix()`, `auditStory`/`measureContrast`, `npm run perf -w @nebula/ui`. Los `.feature` van en `tests/features/hito-019-us-0NN*.feature` (`# language: es`, `@cubre:<AC>`, un solo `@happy` al final de cada archivo) y los steps `.ts` en `tests/steps/` con `tsx` y `tests/support/vue-sfc.cjs`. Las pruebas de componentes van en `packages/ui/tests/<Componente>.test.ts` con happy-dom y cubren todo el componente, presentacion incluida.

## Prueba simultanea

Directiva del usuario: en el QA Increment, todo lo que pueda probarse en simultaneo se prueba en simultaneo. Con `qa.mode = costoso` (`bossdream.json:68-70`) `qa-run` recorre los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest `fileParallelism`, Playwright con varios workers y Stryker con concurrencia. Se serializan con motivo: pruebas que tocan `stores/toasts.ts`, `stores/menu.ts`, `utils/tooltip.ts` (singletons de modulo), `stores/theme.ts` (localStorage) y el cierre de cobertura global.

## Preguntas abiertas para el usuario

1. AC-048.2 exige cifras tabulares en los 26, pero NebulaProgress, NebulaSparkline y otros no muestran cifras. Supuesto — verificar: vale por no aplicar y se documenta «no aplica: motivo» en el registro de validacion.
2. NBadge admite `tone: 'neutral'` (`NBadge.vue:5`, es el valor por defecto) y NProgress `tone: 'primary'`. Supuesto — verificar. Recomendacion (la sigue el plan): `neutral` sale del tipo, el defecto pasa a `info` y la demo se ajusta; 'primary' queda como enfasis fuera de «estado de negocio».
3. NebulaSparkline `tone` 'up'/'down': supuesto — verificar que se mapea a exito/error con icono y texto accesible.
4. AC-049.2 «los 26 alcanzan 80 % y 60 %»: ¿se mide por archivo (supuesto de este plan) o por conjunto?
5. AC-049.3: las referencias de capturas se generan solo en CI (notas.md); en local solo se verifica que las historias existen y la matriz esta declarada. ¿Se acepta?
6. NebulaModal se renombra sin separar (TD-22 lo deja a HITO-013). ¿Se acepta?
7. NebulaField coexiste con NebulaFormField (HITO-006). ¿Se acepta?
8. TD-09 (refactor de NSelect/NDatePicker sobre `useFloating`/`useDismiss`). Supuesto — verificar; recomendado: pagarlo aqui con pruebas de caracterizacion previas.
9. TD-11: unificar los `@media (max-width: 640px)` de NModal, ToastHost y FloatingBar en 720 px (`BP.mobile`) cambia el aspecto entre 641 y 720 px. Supuesto — verificar; recomendado: unificar.
10. TD-16: las graficas existentes conservan sus props (`a`/`b`, `data`, `items`) y solo ganan guardas, `chartScale`/`chartPalette` y `color` opcional en DonutChart. Supuesto — verificar; recomendado: no migrar a `series[]`.
11. TD-24 y NebulaKbd en NebulaHotkeysHelp: recomendado hacerlos aqui (supuesto — verificar).
12. TD-22, TD-23, resto de TD-10, calendario compartido en NDatePicker y Prettier (TD-30): recomendado no hacerlos aqui y dejarlos abiertos en el ledger (supuesto — verificar).
