# Plan — HITO-002 Requisitos visuales y regionales comunes

> Producto de `/bossdream-plan`. Referencia: `spec.md` (QUE), `design.md` (diseno). Agrupamiento: propuesta del planner confirmada por el usuario. Reescrito tras revision adversarial 2026-12-02.

## Rama
- Rama de origen: main · rama actual y de trabajo: feature/sistema-diseno-nebula
- Decision: main es intocable y no existe `dev`; una sola rama de trabajo compartida por los 20 hitos (`biblia/notas.md:11`)

## Commitear al finalizar
- Commitear al finalizar: si (sin push)
- Al cerrar el hito con todo en verde se commitea en feature/sistema-diseno-nebula (`biblia/notas.md:11`)

## Modulo
- tipo: nuevo
- nombre: requisitos-comunes (tokens en `packages/tokens/css/`, servicios en `packages/ui/src/utils/` y `packages/ui/src/stores/`, registro en `packages/ui/src/icons/`)

## Razon de ser

Lo que todo componente hereda: densidad y objetivo tactil de 24 px (US-051), textos inyectables (US-052), cifras tabulares y estados sobre cuatro tonos (US-053), iconografia Lucide + `registerIcons` (US-060) y formatos regionales (US-070). No crea componentes; pilota los servicios en `NebulaProvider`, `NDatePicker`, `NObjectPicker`, `NIcon` y en `apps/demo/src/utils/format.ts`.

## Decisiones del usuario aplicables a este plan

- Pruebas: ningun componente sin probar. Sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 % sobre todo el codigo nuevo o modificado (`biblia/notas.md:7`).
- Entorno de pruebas de componentes: happy-dom con @vue/test-utils lo instala HITO-003, posterior a este hito. Hoy `packages/ui/vitest.config.ts:9` usa `jsdom`; supuesto — verificar: las pruebas de este hito corren en jsdom y migran sin cambios.
- Capturas de regresion visual: Playwright en navegador real; referencias solo en CI (HITO-003). Este hito no genera referencias.
- Iconos: @lucide/vue; AnimateIcons solo como punto de extension `registerIcons` (`biblia/notas.md:8`).
- 24 px tactil: biblia US-051 AC-051.2 y AC-051.4 (`requerimientos.md:1198-1215`) y `biblia/notas.md:6`. ADR 0004 se cita SOLO para el mecanismo de densidad y esta superado en 44 px; lo reemplaza el ADR 0019 de HITO-001. Cuatro tonos: biblia + notas.md; ADR 0006 superado por ADR 0019.
- qa.mode = costoso (`bossdream.json:68-70`).

## Justificacion

Las cinco US no dependen entre si salvo US-053 -> US-067 (HITO-001, anterior). Orden de increments: 1 densidad, 2 textos, 3 cifras/estados (necesita las claves de texto del increment 2 y el registro de iconos), 4 iconos (migracion de dependencia; despues de 3 para que el mapeo de iconos de estados se pruebe sobre el registro ya migrado), 5 formato regional (usa el diccionario/locale y el provider), 6 QA. Alternativas: ver `bossdream_projects/sistema-diseno-nebula/roadmap.md`.

## Pruebas simultaneas (directiva del usuario)

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Flujo (que / por que)

Un increment por US (051, 052, 053, 060, 070) y un QA Increment final. Cada uno es entregable y verificable por separado. Pipeline por increment (alineado con `pipeline.json`): `npm run typecheck` (build), theme-check, gherkin, `npm test -w @nebula/ui` (unit), `npx cucumber-js` (bdd), `npx stryker run stryker-config.json` (mutation; e2e deshabilitado en `pipeline.json`, la verificacion funcional con Playwright se hace sobre la demo `npm run dev -w @nebula/demo` en `http://localhost:5173`, `apps/demo/vite.config.ts:21`, porque Histoire llega en HITO-003). Los `.feature` van en `tests/features/hito-002-us-0NN.feature` y los steps en `tests/steps/hito-002-us-0NN.steps.ts` (`cucumber.js:1`); como cucumber corre en Node sin DOM, los escenarios ejercitan servicios y analisis de CSS; el DOM lo cubre Vitest.

## Clasificacion

tipo: new   ·   complejidad: large

## Investigacion (research-log)
| Pregunta | Tool/agente | Hallazgo | Como informo el plan |
|---|---|---|---|
| ¿Existe ya densidad compacta o consumo de `--tap`? | Grep `--tap`, `data-density`, `--density` en packages/ y apps/ | `--tap: 44px` solo se define (`tokens.css:45`), nadie lo consume; no hay `data-density` ni `--density`; `--h-control` se usa en 8 puntos de `packages/ui/src` | Pasos 1.1-1.2: redefinir `--tap` a 24 px y anadir overrides compactos; riesgo acotado |
| ¿Que parte de US-060 ya existe? | Read `packages/ui/src/icons/index.ts:30-33` | `icons` y `registerIcons(extra)` ya existen y hacen fallback a `baseIcons`; solo falta migrar la dependencia (`package.json:34`, `vite.config.ts:9`, `icons/index.ts:9`) y probar | Increment 4 prueba y migra, no reimplementa |
| ¿Que textos y formatos estan fijos? | Grep de `'es-MX'` y literales en `NDatePicker.vue`, `NObjectPicker.vue`, `apps/demo/src` | `NDatePicker.vue:21-22,60,77,80` y `NObjectPicker.vue:32,34,52` fijan texto/locale; `apps/demo/src/utils/format.ts:4-7,21` y `CalendarView.vue:9,16,42` fijan `es-MX` | Increments 2 y 5 migran los dos pilotos y el formateo de la demo; el resto de componentes queda en HITO-019 |
| ¿Hay tonos/iconos de estado reutilizables? | Read `tokens.css:68-71,97-100`, `icons/index.ts:17-18`, `NBadge.vue:5` | Existen `--success/info/warning/error-*` e iconos `success/info/warning/error`; `NBadge` acepta ademas `neutral` (no es un estado de negocio) | Increment 3 no anade colores; `resolveStatus` mapea solo a esos cuatro |
| ¿Que relacion hay entre idioma y formato? | Read `docs/adr/0008-internacionalizacion-inyectable.md` (Consequences, Neutral) vs `requerimientos.md:1630-1632` | ADR 0008 liga el idioma al formato; la biblia define formatos regionales como eje propio con Mexico por defecto | Ejes independientes (design.md, pregunta abierta 4) |
| ¿Estan listos los prerrequisitos de pruebas? | Read `packages/ui/vitest.config.ts:9`, `stryker-config.json:4-7`, `cucumber.js:1`, `ls tests/features` | jsdom, happy-dom ausente; Stryker solo muta `stores/` y `utils/`; `tests/features` y `tests/steps` vacios | Pasos 1.9 y 6.x: pruebas en jsdom; el paso 4.8 amplia cobertura/mutacion a `src/icons`; migracion a happy-dom y Stryker sobre componentes = HITO-003 |

## Impacto cross-flow
| Flujo afectado | Verificado con | ¿Choca? | Mitigacion |
|---|---|---|---|
| `packages/tokens/css/tokens.css` y `base.css` | Grep `var(--h-control` y `--tap` | Si: `--h-control` en 8 puntos de `packages/ui/src`; comodo conserva 44/36/52 | Compacto solo bajo `[data-density='compact']`; comodo no cambia (supuesto — verificar con prueba de tokens comodo 1.9 y escenario 1.11(a)) |
| `packages/ui/vite.config.ts` y `package.json` | Read | Si: externals de `lucide-vue-next` | Pasos 4.3-4.4 |
| `NDatePicker` y `NObjectPicker` | Read | Si: textos y locale fijos | Pasos 2.5, 5.6 y 5.8 con pruebas de regresion en espanol/Mexico |
| `apps/demo` | `npm run typecheck` y `NEBULA_DIST=1 npm run build -w @nebula/demo` | Posible: `format.ts` y `CalendarView.vue` | Paso 5.7; `apps/demo` no tiene pruebas automaticas: se verifica con typecheck, build en dist (5.9) y escenario Playwright (5.10) |
| `docs/ARCHITECTURE.md`, `DEMO-NOTES.md:82`, `docs/adr/0003:24` | Grep `lucide-vue-next` | Si: mencionan el nombre de la dependencia | Paso 4.11 (doc-check); ADR 0003 no se edita: lo reemplaza el ADR 0020 |

## Deuda tecnica (informativa, NO bloqueante)
Ver docs/TECH_DEBT.md, filas con Hito = HITO-002 (el orquestador las completa).

## Decisiones (opcion elegida vs descartadas)
Ver `design.md`, tabla "Decisiones tomadas".

## Increments

Convenciones: precondicion de todos los increments — comprobar `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md` (supuesto — verificar: HITO-001 cerrado y checklist aprobado (AC-066.2); si no, detener). Este hito no crea componentes, asi que no hay registro de validacion por componente; los pilotos `NDatePicker`/`NObjectPicker` dejan constancia en `docs/catalog/registro-validacion/NDatePicker.md` y `NObjectPicker.md` solo si HITO-001 define ese formato (supuesto — verificar). Sin comentarios en el codigo (`.claude/rules/comentarios.md`).

### Increment 1: Densidad comoda y compacta, y objetivo tactil minimo (US-051) — cubre AC-051.1, AC-051.2, AC-051.3, AC-051.4
- Justificacion / fuentes: US-051 en `requerimientos.md:1198-1215`. Dependencias: ninguna de otras historias (`requerimientos.md:1207`). Entregable propio: tokens y almacen de densidad verificables sin los demas increments.
- Pasos:
  - [ ] 1.1 Editar `packages/tokens/css/tokens.css`: anadir en `:root` el token `--h-row` (comodo 52px, supuesto — verificar) y un bloque `[data-density='compact']` que sobrescribe `--h-control` (36px), `--h-control-sm` (28px), `--h-control-lg` (44px), `--sp-2..--sp-6` reducidos ~25 % y `--h-row` (36px); los valores son supuesto — verificar y se calibran segun ADR 0016. Verificacion: Vitest `density.test.ts` (1.9) lee el CSS y compara compacto < comodo en cada token — fuente: `tokens.css:42-56` (valores actuales), AC-051.1 `requerimientos.md:1211`, ADR 0004 (solo mecanismo; superado en 44 px por ADR 0019); porque: sin overrides no hay modo compacto
  - [ ] 1.2 Editar `packages/tokens/css/tokens.css:45`: `--tap: 44px` pasa a `--tap: 24px` (minimo WCAG 2.2 2.5.8, nombre publico conservado por ADR 0009) — fuente: AC-051.2 `requerimientos.md:1212`, AC-051.4 `requerimientos.md:1214`, `biblia/notas.md:6`; porque: 44 px no es requisito y `--tap` sin consumidores hoy (grep) es el unico lugar donde el 44 px se declara como objetivo tactil
  - [ ] 1.3 Crear `packages/ui/src/stores/density.ts` siguiendo el patron de `stores/theme.ts:10-24,32-45`: `density = reactive({ mode: 'comfortable' })`, `applyDensity()` escribe `document.documentElement.dataset.density`, `initDensity({ storageKey?, mode? })` lee/guarda `${key}-density` con el `safe()` de `theme.ts:6`, valor invalido cae a `comfortable` — fuente: `theme.ts:10-45`, AC-051.1; porque: el modo comodo debe ser el predeterminado y la preferencia sobrevivir a recargas
  - [ ] 1.4 Editar `packages/ui/src/components/NebulaProvider.vue`: prop `density?: 'comfortable' | 'compact'` (supuesto — verificar nombre), `watchEffect` que asigna `density.mode` y llama `applyDensity()`; sin cambio de DOM visible — fuente: `NebulaProvider.vue:8-9` (props actuales), design.md "API definida"; porque: la aplicacion declara la densidad una sola vez
  - [ ] 1.5 Editar `packages/ui/src/plugin.ts` para aceptar `density` en las opciones de `NebulaUI.install` y llamar `initDensity(options.density)`; exportar `density`, `initDensity`, `applyDensity` y el tipo `DensityMode` en `packages/ui/src/index.ts` junto a los exports de tema (bloque `theme, initTheme`, ubicado con `grep -n "initTheme" packages/ui/src/index.ts`) — fuente: `plugin.ts:9-14`; porque: API publica coherente con el tema (ADR 0009)
  - [ ] 1.6 Auditar objetivos tactiles: tabla en `packages/ui/tests/density.test.ts` que parsea `tokens.css` y exige que en comodo y en compacto `--h-control-sm` y `--tap` sean >= 24 px; revisar a mano los tamanos fijos `height: 4xpx` de `ToastHost.vue` y `NObjectPicker.vue` (grep) y documentar los que queden < 24 px con la excepcion por espaciado — fuente: AC-051.2 `requerimientos.md:1212`; porque: el criterio es verificable por numero, no por inspeccion visual
  - [ ] 1.7 AC-051.3 (navegadores): en este hito se verifica Chromium con Playwright sobre la demo (1.11) y se comprueba que el CSS nuevo solo usa propiedades del baseline de ADR 0011 (selector de atributo y variables CSS); Edge, Firefox y Safari quedan para la matriz de navegadores de HITO-003 (Playwright projects) — fuente: `docs/adr/0011-navegadores-evergreen.md` (Decision Outcome), AC-051.3 `requerimientos.md:1213`; porque: HITO-003 instala Playwright y los 3 motores; declarar el diferimiento evita marcar el AC como cumplido sin prueba (supuesto — verificar con el usuario, pregunta abierta 7)
  - [ ] 1.8 AC-051.4: escenario Gherkin y prueba que fallan si `--tap` o cualquier token de altura minima declara 44 px como requisito (`--tap` debe ser 24 px) — fuente: AC-051.4 `requerimientos.md:1214`; porque: el criterio es negativo y se verifica como ausencia
  - [ ] 1.9 Escenarios y pruebas: `tests/features/hito-002-us-051.feature` (adversarial primero: compacto con altura < 24 px rechazado; valor de modo invalido cae a comodo; sin atributo = comodo; compacto reduce `--h-control`; un solo @happy al final) con `tests/steps/hito-002-us-051.steps.ts`; pruebas `packages/ui/tests/density.test.ts` (tokens, store) y `packages/ui/tests/NebulaProvider.test.ts` (la prop fija `data-density`, cambia reactivamente, valor invalido) — gherkin-gen y test-gen · fuente: `plans/_TEMPLATE/example.feature` (formato), AC-051.1/051.2/051.4; porque: ningun componente sin probar (`biblia/notas.md:7`), cobertura 80 % y mutacion 60 %
  - [ ] 1.10 Pipeline: `npm run typecheck`, theme-check, gherkin, `npm test -w @nebula/ui`, `npx cucumber-js`, `npx stryker run stryker-config.json` — fuente: `pipeline.json` stages build/theme-check/gherkin/unit/bdd/mutation; porque: los gates de cierre
  - [ ] 1.11 Verificacion funcional con Playwright sobre `http://localhost:5173` (vista de nuevo proyecto, `apps/demo/src/views/ProjectFormView.vue`): (a) sin atributo, la altura de un `NButton` md mide 44 px; (b) tras `document.documentElement.dataset.density='compact'` mide 36 px y el espaciado entre campos disminuye; (c) ningun boton interactivo mide menos de 24x24 px (barrido con `getBoundingClientRect`); (d) alternar claro/oscuro no cambia la densidad — fuente: AC-051.1/051.2; porque: confirma el efecto real en la demo
  - [ ] 1.12 doc-check: actualizar `docs/catalog/design-tokens.md` (tokens `--h-row`, `data-density`, `--tap`, `last_verified`) con docs-rewrite — fuente: `docs/catalog/design-tokens.md:1-10`; porque: los nombres de tokens son API publica (ADR 0009)
- Conexiones: gherkin-gen, test-gen, docs-rewrite.
- Criterio de aceptacion: AC-051.1 a AC-051.4 verificados (051.3 parcial, declarado); sin colores, radios ni sombras quemados.
- Verificacion funcional: pasos 1.11 (4 escenarios).
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)

### Increment 2: Textos traducibles (US-052) — cubre AC-052.1, AC-052.2
- Justificacion / fuentes: US-052 en `requerimientos.md:1222-1240`. Dependencias: ninguna (`requerimientos.md:1231`).
- Pasos:
  - [ ] 2.1 Crear `packages/ui/src/utils/i18n.ts`: `createI18n({ locale, dictionaries })`, clave de inyeccion `NEBULA_I18N`, `useI18n()` devuelve `{ locale, t(key, params?) }`, `extendDictionary(locale, entries)`; clave desconocida devuelve la propia clave (no lanza) y `{param}` se interpola — API supuesto — verificar — fuente: ADR 0008 (Decision Outcome), AC-052.1 `requerimientos.md:1235`; porque: servicio propio sin dependencia nueva (ADR 0014 exige ADR para una biblioteca)
  - [ ] 2.2 Crear `packages/ui/src/utils/i18n/es.ts` y `packages/ui/src/utils/i18n/en.ts` con las claves de los dos pilotos: `nebula.datepicker.placeholder` (Elegir fecha / Pick a date), `.today` (Hoy / Today), `.clear` (Borrar / Clear), `.calendar` (Calendario, {month} / Calendar, {month}), `nebula.objectpicker.none` (Sin seleccion / No selection), `.choose` (Elegir: {label} / Choose: {label}), `nebula.common.cancel` (Cancelar / Cancel) — fuente: `NDatePicker.vue:60,67,80`, `NObjectPicker.vue:32,34,52`; porque: es el inventario real de textos fijos de los pilotos
  - [ ] 2.3 Editar `NebulaProvider.vue`: prop `locale?: 'es' | 'en'` (defecto `es`) y `provide(NEBULA_I18N, ...)`; sin Provider, `useI18n()` usa un contexto global por defecto en `es` para que los componentes funcionen sueltos — fuente: AC-052.1; porque: la libreria no debe fallar fuera del Provider
  - [ ] 2.4 Exportar `useI18n`, `createI18n`, `extendDictionary` y el tipo `NebulaLocale` en `packages/ui/src/index.ts` (junto a `useMedia`, `grep -n "useMedia" packages/ui/src/index.ts`) — fuente: `index.ts` (grep); porque: el generador debe poder inyectar su diccionario
  - [ ] 2.5 Migrar los textos de `NDatePicker.vue` y `NObjectPicker.vue` a `t(...)` con las claves de 2.2 (comportamiento en espanol identico) — fuente: `NDatePicker.vue:60,67,80`, `NObjectPicker.vue:32,34,52`; porque: pilotos que demuestran el servicio; el resto de componentes existentes es US-048 (HITO-019); inventario del resto: `grep -rnE "'[A-ZÁÉÍÓÚ][a-záéíóúñ ]+'" packages/ui/src/components` se entrega en el Reporte de Desarrollo para HITO-019
  - [ ] 2.6 AC-052.2: prueba que recorre las claves de `es` y `en` y exige el prefijo `nebula.`, que ambas tengan las mismas claves y que `extendDictionary('es', { 'erp.pedido.titulo': 'Pedido' })` sea resuelto por `t` sin existir en la libreria — fuente: AC-052.2 `requerimientos.md:1236`; porque: demuestra que el dominio lo aporta el generador
  - [ ] 2.7 Escenarios y pruebas: `tests/features/hito-002-us-052.feature` (adversarial primero: clave inexistente, parametro faltante, locale desconocido cae a `es`, diccionario extendido, cambio a ingles hace que "Hoy" del selector de fecha aparezca como "Today", happy al final) y `packages/ui/tests/i18n.test.ts`, ampliar `NebulaProvider.test.ts`, `NDatePicker.test.ts`, `NObjectPicker.test.ts` — fuente: ejemplo de la biblia `requerimientos.md:1238` adaptado a un componente existente (NebulaFormActions es de HITO-006); porque: cobertura 80 % y mutacion 60 %
  - [ ] 2.8 Pipeline: igual que 1.10
  - [ ] 2.9 Verificacion funcional con Playwright sobre `http://localhost:5173`, vista de nuevo proyecto: (a) por defecto el selector muestra "Elegir fecha"; (b) ejecutar `locale='en'` en el Provider (cambio temporal en la demo con `page.evaluate` sobre el estado reactivo exportado) y confirmar "Pick a date" y "Today"; (c) el nombre accesible del boton del selector cambia a ingles; (d) volver a `es` restituye el texto
  - [ ] 2.10 doc-check: crear/actualizar la referencia de claves en `docs/catalog/` con docs-rewrite y actualizar `docs/adr/0008` solo por nota en ADR 0020 (no se edita el ADR aceptado) — fuente: `docs/adr/0008-internacionalizacion-inyectable.md`; porque: los ADR aceptados son inmutables
- Conexiones: gherkin-gen, test-gen, docs-rewrite.
- Criterio de aceptacion: AC-052.1 y AC-052.2 verificados; sin textos de dominio en la libreria.
- Verificacion funcional: paso 2.9 (4 escenarios).
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)

### Increment 3: Cifras tabulares y estados sobre cuatro tonos (US-053) — cubre AC-053.1, AC-053.2, AC-053.3
- Justificacion / fuentes: US-053 en `requerimientos.md:1244-1262`. Dependencia: US-067 (`requerimientos.md:1253`). Usa las claves del increment 2.
- Pasos:
  - [ ] 3.0 Precondicion: comprobar que existe `docs/catalog/catalogo-subestados.md` (supuesto — verificar: HITO-001 cerrado y catalogo aprobado, AC-067.1 a AC-067.3; si el archivo no existe, detener; si existe sin aprobar, continuar y marcar AC-053.2 como supuesto en el Reporte)
  - [ ] 3.1 Editar `packages/tokens/css/base.css`: anadir la clase `.n-num` con `font-variant-numeric: tabular-nums; text-align: right` — fuente: ADR 0005 (Decision Outcome: `tabular-nums` y alineacion a la derecha), AC-053.1 `requerimientos.md:1257`; porque: una sola regla compartida evita que cada componente nuevo decida; los componentes nuevos de HITO-004 en adelante la usan
  - [ ] 3.2 Crear `packages/ui/src/utils/status.ts`: tipo `StatusTone = 'success' | 'info' | 'warning' | 'error'`, `resolveStatus(id)` -> `{ tone, icon, labelKey }` desde una tabla `statuses` con una entrada por sub-estado del catalogo (ej. `borrador` -> info, `cancelado` -> error) y `registerStatuses(table)` para sub-estados del generador; sub-estado desconocido lanza `Error` (no hay tono por defecto) — fuente: `docs/catalog/catalogo-subestados.md` (HITO-001), AC-053.2 `requerimientos.md:1258`; porque: todo estado debe caer en uno de cuatro tonos
  - [ ] 3.3 En `status.ts` los iconos salen del registro existente (`success`, `info`, `warning`, `error`; `icons/index.ts:17-18`) y los textos por clave `nebula.status.<id>` en `es.ts` y `en.ts` (increment 2) — fuente: `icons/index.ts:17-18`, AC-053.3 `requerimientos.md:1259`; porque: icono y texto ademas del color
  - [ ] 3.4 Exportar `resolveStatus`, `registerStatuses` y `StatusTone` en `packages/ui/src/index.ts`; no anadir tokens de color (los tonos usan `--success/info/warning/error-*`, `tokens.css:97-100`) — fuente: AC-053.3 (la libreria no anade colores); porque: coherencia visual
  - [ ] 3.5 Pruebas: `packages/ui/tests/status.test.ts` — por cada sub-estado del catalogo: devuelve exactamente un tono de los cuatro, el icono existe en `icons`, la clave de texto existe en `es` y `en`; `cancelado` -> error, `borrador` -> info; desconocido lanza; `registerStatuses` con tono `neutral` o quinto tono se rechaza (typecheck + prueba) — test-gen; y `packages/ui/tests/num-class.test.ts` que lee `base.css` y exige `tabular-nums` y `text-align: right` en `.n-num` (AC-053.1) — fuente: AC-053.2, AC-053.3; porque: sin componente nuevo, el AC se verifica sobre servicio y CSS
  - [ ] 3.6 Contraste puntual de los cuatro pares fg/bg de tono en claro y oscuro con la herramienta de color (`check_contrast`), 4.5:1 texto y 3:1 icono, resultado en el Reporte; el catalogo completo de contraste y axe es HITO-003 — fuente: `docs/adr/0010-accesibilidad-wcag-22-aa.md:23`, `tokens.css:97-100`; porque: el requisito comun de contraste aplica a los tonos
  - [ ] 3.7 Escenarios Gherkin `tests/features/hito-002-us-053.feature` (adversarial: sub-estado desconocido, quinto tono, cifra negativa sin alineacion, `borrador` -> info, `cancelado` -> error; un happy) y `tests/steps/hito-002-us-053.steps.ts` — gherkin-gen · fuente: `plans/_TEMPLATE/example.feature`, AC-053.2; porque: etapa gherkin bloqueante
  - [ ] 3.8 Pipeline: igual que 1.10
  - [ ] 3.9 Verificacion funcional con Playwright sobre la demo (`http://localhost:5173`): inyectar un `<span class="n-num">1234.5</span>` con `page.evaluate` en una vista de tabla y comprobar `getComputedStyle` (`font-variant-numeric` incluye `tabular-nums`, `text-align: right`); y renderizar `resolveStatus('borrador')` en un `NBadge` existente con tono e icono resueltos y verificar tono, icono y texto — fuente: AC-053.1, AC-053.3
  - [ ] 3.10 doc-check: documentar `.n-num` y `resolveStatus` en `docs/catalog/` con docs-rewrite — fuente: `docs/catalog/design-tokens.md`
- Conexiones: gherkin-gen, test-gen, docs-rewrite.
- Criterio de aceptacion: AC-053.1 a AC-053.3 verificados sobre servicio/CSS (los componentes nuevos de HITO-004+ adoptan `.n-num` y `resolveStatus`); sin colores nuevos.
- Verificacion funcional: paso 3.9 (2 escenarios).
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)

### Increment 4: Iconografia (US-060) — cubre AC-060.1, AC-060.2, AC-060.3
- Justificacion / fuentes: US-060 en `requerimientos.md:1402-1420`. Dependencias: ninguna (`requerimientos.md:1411`). AC-060.2 y AC-060.3 ya existen en `packages/ui/src/icons/index.ts:32-33` y se extienden con pruebas.
- Pasos:
  - [ ] 4.1 Redactar `docs/adr/0020-lucide-vue-y-animateicons-punto-de-extension.md` con la plantilla `docs/adr/0000-template.md` (status proposed hasta aprobacion del usuario): reemplaza lo que ADR 0003 (`docs/adr/0003-monorepo-paquetes-licencia-npm.md:24`) y ADR 0007 dicen de `lucide-vue-next`; fija `@lucide/vue` 1.86.0 (ISC), AnimateIcons solo via `registerIcons`, sin integracion oficial (`docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md:41` deja pendiente licencia); anade la nota de ejes independientes idioma/region (ADR 0008) — fuente: `biblia/notas.md:8`, registro npm (lucide-vue-next marcado obsoleto, 2026-12-02: verificar con `npm view lucide-vue-next deprecated`); porque: los ADR aceptados son inmutables (adr-new no es invocable: se redacta a mano)
  - [ ] 4.2 Ejecutar `npm uninstall lucide-vue-next -w @nebula/ui` y `npm install @lucide/vue@1.86.0 -w @nebula/ui` actualizando `packages/ui/package.json:34` y `package-lock.json`; verificar `npm view @lucide/vue@1.86.0 license` = ISC — fuente: `packages/ui/package.json:34`; porque: cambiar la dependencia despues de publicar rompe a los consumidores
  - [ ] 4.3 Editar `packages/ui/src/icons/index.ts:9`: `from '@lucide/vue'`; confirmar que cada nombre importado (lineas 1-9) existe con `npm run typecheck` — fuente: `icons/index.ts:1-9`; porque: los nombres de iconos pueden diferir entre paquetes (supuesto — verificar)
  - [ ] 4.4 Editar `packages/ui/vite.config.ts:9`: externals `['vue', '@lucide/vue', /^@lucide\/vue\//]`; `npm run build:lib` y `grep -c lucide packages/ui/dist/nebula-ui.js` debe mostrar solo importaciones externas — fuente: `vite.config.ts:9`; porque: no empaquetar la dependencia
  - [ ] 4.5 Confirmar que `NIcon.vue` no importa Lucide directamente (usa `icons[props.name]`, `NIcon.vue:4,9`) y no requiere cambio; si aparece algun otro import, `grep -rn "lucide-vue-next" packages apps --include=*.vue --include=*.ts` debe quedar vacio (excluye dist) — fuente: `NIcon.vue:4-9`
  - [ ] 4.6 Pruebas de AC-060.1/060.2/060.3 en `packages/ui/tests/icons.test.ts`: (a) `icons` contiene cada clave de `baseIcons` y son componentes Vue; (b) `registerIcons({ home: Custom })` reemplaza ese icono y `NIcon` lo renderiza; (c) icono no registrado: `NIcon` con `name` inexistente no lanza (renderiza vacio) — comportamiento a confirmar en el test (supuesto — verificar); (d) sin llamar a `registerIcons`, `NIcon` renderiza el SVG de Lucide; el test aisla el estado con `vi.resetModules()` — fuente: `icons/index.ts:32-33`, `NIcon.vue`, AC-060.2/060.3 `requerimientos.md:1416-1417`; porque: el modulo es singleton y se debe probar el estado sin extension
  - [ ] 4.7 Gherkin `tests/features/hito-002-us-060.feature` (adversarial: nombre inexistente, registrar dos veces, registrar un icono animado, sin AnimateIcons; happy al final) y `tests/steps/hito-002-us-060.steps.ts` — gherkin-gen · fuente: `plans/_TEMPLATE/example.feature`
  - [ ] 4.8 Anadir `src/icons/**/*.ts` al `coverage.include` de `packages/ui/vitest.config.ts:10` y al `mutate` de `stryker-config.json:4-7` (unico cambio de configuracion de pruebas de este hito) — fuente: `vitest.config.ts:10`, `stryker-config.json:4-7`; porque: el codigo modificado debe medirse (80 %/60 %)
  - [ ] 4.9 Pipeline: igual que 1.10 mas `npm run build:lib` y `NEBULA_DIST=1 npm run build -w @nebula/demo`
  - [ ] 4.10 Verificacion funcional con Playwright sobre la demo: (a) los iconos de la barra lateral se ven (SVG presentes) tras la migracion; (b) `window` no devuelve errores en consola; (c) tras `registerIcons` con un icono de prueba en `page.evaluate`, el icono sustituido aparece
  - [ ] 4.11 doc-check: actualizar `docs/ARCHITECTURE.md` y `DEMO-NOTES.md:82` (mencion de `lucide-vue-next`) con docs-rewrite; `docs/adr/0003` y `0007` no se editan — fuente: grep `lucide-vue-next`
- Conexiones: gherkin-gen, test-gen, docs-rewrite.
- Criterio de aceptacion: AC-060.1 a AC-060.3 verificados; ADR 0020 redactado; build limpio.
- Verificacion funcional: paso 4.10 (3 escenarios).
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)

### Increment 5: Formatos regionales (US-070) — cubre AC-070.1, AC-070.2, AC-070.3
- Justificacion / fuentes: US-070 en `requerimientos.md:1617-1635`. Dependencias: ninguna (`requerimientos.md:1626`). Usa `NebulaProvider` (increments 1 y 2).
- Pasos:
  - [ ] 5.1 Crear `packages/ui/src/utils/region.ts`: tipo `RegionalFormat` (`id`, `locale`, `currency`, `decimalSeparator`, `groupSeparator`, `dateStyle`, mascaras opcionales `phoneMask`, `postalMask` — campos supuesto — verificar, pregunta abierta 3), registro `regions` con `mx` (`es-MX`, MXN), `us` (`en-US`, USD), `ca` (`en-CA`, CAD), `registerRegion(format)` (valida campos y rechaza id vacio), `useRegion()` y `region` reactivo con `mx` por defecto — fuente: AC-070.1 `requerimientos.md:1630`, AC-070.2 `requerimientos.md:1631`; porque: tres formatos base y Mexico por defecto
  - [ ] 5.2 En `region.ts` anadir `formatDate(value, options?)`, `formatNumber(n, options?)` y `formatMoney(n)` basados en `Intl` con el `locale` de la region activa — fuente: `apps/demo/src/utils/format.ts:4-7` (comportamiento actual a conservar para `mx`); porque: reemplaza `'es-MX'` quemado
  - [ ] 5.3 AC-070.3: archivo de configuracion `nebula.regions.json` (lista de `RegionalFormat`) cargado con `loadRegions(json)` que llama a `registerRegion` por entrada; propiedad `region` en `NebulaProvider` selecciona la activa; "precargado con un comando" = llamada de precarga `loadRegions(...)` en el arranque de la aplicacion (supuesto — verificar, pregunta abierta 2) — fuente: AC-070.3 `requerimientos.md:1632`; porque: el consumidor anade un pais sin tocar la libreria
  - [ ] 5.4 Editar `NebulaProvider.vue`: prop `region?: string` (defecto `mx`), `watchEffect` que fija `region.active`; region desconocida cae a `mx` y avisa una vez en consola solo en desarrollo — fuente: `NebulaProvider.vue:8-9`; porque: ejes independientes del idioma (design.md)
  - [ ] 5.5 Exportar `useRegion`, `registerRegion`, `loadRegions`, `formatDate`, `formatNumber`, `formatMoney` y el tipo `RegionalFormat` en `packages/ui/src/index.ts` (junto a `useMedia`)
  - [ ] 5.6 Editar `NDatePicker.vue:21-22,77`: sustituir los tres `toLocaleDateString('es-MX', ...)` por `formatDate` de la region activa; el resultado con `mx` debe ser identico al actual — fuente: `NDatePicker.vue:21-22,77`; porque: demuestra AC-070.1 en un componente con diferencia por pais
  - [ ] 5.7 Editar `apps/demo/src/utils/format.ts:4-7,21` y `apps/demo/src/views/CalendarView.vue:9,16,42` para usar `formatDate`/`formatMoney`/`formatNumber` de la libreria, conservando las funciones exportadas `fmtDate`, `fmtShort`, `fmtMoney`, `fmtCompact`, `dayLabel` — fuente: esos archivos y lineas; porque: la demo debe cambiar con el formato regional; las otras vistas se adaptan en HITO-011
  - [ ] 5.8 Pruebas y escenarios: `tests/features/hito-002-us-070.feature` (adversarial: region desconocida, `registerRegion` con id duplicado o campos faltantes, JSON invalido, `mx` por defecto, `us` formatea `11/20/2026` y moneda USD, `ca`; happy al final), `tests/steps/hito-002-us-070.steps.ts`, `packages/ui/tests/region.test.ts` y ampliar `NDatePicker.test.ts` — fuente: AC-070.1 a AC-070.3; porque: cobertura 80 % y mutacion 60 %
  - [ ] 5.9 Pipeline: igual que 1.10 mas `NEBULA_DIST=1 npm run build -w @nebula/demo` y `npm run typecheck` (la demo no tiene pruebas automaticas, `apps/demo` sin carpeta de tests)
  - [ ] 5.10 Verificacion funcional con Playwright sobre la demo: (a) por defecto el selector muestra el mes y la fecha en espanol de Mexico; (b) cambiar a region `us` en el estado del Provider muestra la fecha en formato EE. UU.; (c) un formato anadido con `loadRegions` es seleccionable; (d) region desconocida cae a Mexico sin romper
  - [ ] 5.11 doc-check: documentar formatos regionales y el formato de `nebula.regions.json` en `docs/catalog/` con docs-rewrite; registrar la nota de ejes independientes en ADR 0020
- Conexiones: gherkin-gen, test-gen, docs-rewrite.
- Criterio de aceptacion: AC-070.1 a AC-070.3 verificados.
- Verificacion funcional: paso 5.10 (4 escenarios).
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)

### Increment 6 (ultimo): QA Increment — cubre AC-051.1, AC-051.2, AC-051.3, AC-051.4, AC-052.1, AC-052.2, AC-053.1, AC-053.2, AC-053.3, AC-060.1, AC-060.2, AC-060.3, AC-070.1, AC-070.2, AC-070.3
- Justificacion / fuentes: ultimo increment obligatorio; QA profundo con `bossdream.json:68-70` `qa.mode = costoso`.
- Pasos:
  - [ ] 6.1 Ejecutar la skill `bossdream-core:qa-increment` (la invoca el agente en `/bossdream-implement`): Test Inventory, QA Manager, `bossdream-core:qa-run` en el modo de `bossdream.json > qa.mode`, Test Critic, re-verificacion — fuente: skill `bossdream-core:qa-increment`; porque: cierre de calidad del hito
  - [ ] 6.2 Flujo multi-componente: invocar `bossdream-core:flow-test-gen` para el flujo `NebulaProvider(density, locale, region)` -> `NDatePicker` -> texto, formato y altura coherentes, con transiciones: comodo -> compacto -> comodo; es -> en; mx -> us -> region desconocida -> mx; y el round-trip completo — fuente: skill `bossdream-core:flow-test-gen`; porque: los tres ejes son independientes y deben combinarse sin interferirse
  - [ ] 6.3 PRUEBAS SIMULTANEAS OBLIGATORIAS: el Test Inventory marca por caso si es paralelizable (sin estado compartido ni orden). Se ejecutan en simultaneo, dentro de cada ejecutor (Vitest con archivos en paralelo, Playwright con varios workers, Stryker con concurrencia), todas las pruebas paralelizables: unitarias, Gherkin, accesibilidad, regresion visual y mutacion por archivo independiente; `bossdream-core:qa-run` en modo costoso sigue recorriendo los casos obligatorios uno por uno y ninguno se omite. Se serializan con motivo escrito los casos que comparten estado global: `stores/density.ts`, `stores/theme.ts` (ambos escriben `document.documentElement.dataset`), `utils/region.ts` (registro de modulo) y `icons/index.ts` (registro `icons` mutado por `registerIcons`, `icons/index.ts:32-33`) cuando un archivo de pruebas no aisla con `vi.resetModules()` — fuente: instruccion del usuario en `/bossdream-plan`; porque: se esta probando la capacidad de multitesting simultaneo
  - [ ] 6.4 El Reporte de Desarrollo incluye la tabla «paralelo / serial / motivo» con tiempos de cada tanda — fuente: misma instruccion; porque: es la evidencia de que el multitesting funciono
  - [ ] 6.5 Cierre: typecheck, theme-check, gherkin, unit, bdd, mutation en verde con evidencia; cobertura >= 80 % y mutacion >= 60 % sobre lo modificado; commit en `feature/sistema-diseno-nebula` sin push (`biblia/notas.md:11`)
- Conexiones: `bossdream-core:qa-increment`, `bossdream-core:qa-run`, `bossdream-core:flow-test-gen`, `bossdream-qa-planner`, `bossdream-qa-auditor`.
- Pipeline del increment: `test-checks` en verde con veredicto `QA VERDICT: ACCEPTED`.
- Criterio de aceptacion: veredicto ACCEPTED sin razones abiertas y reporte con la tabla paralelo/serial; ninguna prueba paralelizable corrida en serie sin justificacion.
- Verificacion funcional: la ejecuta `qa-run` (Playwright sobre la demo; no hay datos persistentes, sin dbhub).
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)
