# Design — HITO-011 Extracción y adopción por la demo

> Diseno del hito. Modulo: existente `apps/demo` (con pruebas de aislamiento en `packages/ui/tests/`). Cubre FEAT-011. Todo nombre de prop, evento o ruta que la biblia o los hitos previos no fijan esta marcado «supuesto — verificar» y listado en «Preguntas abiertas para el usuario».

## Contexto

Este hito es de verificacion y sustitucion, no de creacion de componentes. Los componentes los entregan HITO-006 (NebulaForm), HITO-007 (NebulaTable) y HITO-009 (NebulaSidebar, NebulaTopbar, NebulaTabStrip, NebulaAppContainer). La demo hoy tiene copias acopladas a sus stores y a `@/data/mock` (TD-06, TD-07, TD-21 en `docs/TECH_DEBT.md`).

Estado verificado de `apps/demo/src` (Read/Grep):
- `App.vue:3-5` importa `AppSidebar`, `AppTopbar`, `TabStrip` locales; `:42-55` arma la carcasa inline; `:57-65` es la hoja movil con `Teleport`; `:29-33` atajos globales (Ctrl+K, T); `:11-25` registro de vistas.
- `components/layout/AppSidebar.vue:6-8` importa `ui`, `ws/openView`, `projectFilter`; `AppTopbar.vue:5-8` importa `ui`, `workspace`, `@/data/mock`, `@/utils/format`; `TabStrip.vue:4` importa `@/stores/workspace`; `NavNode.vue` es sub-pieza recursiva de la barra lateral; `navTree.ts` es el arbol de navegacion de ejemplo (datos).
- `views/ProjectsView.vue:136-170`: `<div class="tablewrap">` con `<table class="tbl">` (`:137`) y pie `<footer class="pager">` (`:164-170`); el orden, filtro, pagina y seleccion viven en la vista.
- `views/ProjectFormView.vue:66-105`: `<form class="page">` con cinco `NCard` (`:74,82,89,95,100`) y la validacion (`err/ok/blur/submit`) en la vista.
- `components/UserAvatar.vue` y `UserAvatarStack.vue`: adaptadores sobre `userById` de `@/data/mock`.
- `stores/workspace.ts`, `stores/ui.ts`, `stores/filters.ts`, `data/mock.ts`, `utils/format.ts`, `utils/appMenu.ts`: estado y datos propios de la demo.

## Inventario archivo por archivo de la demo

| Archivo (apps/demo/src) | Destino | Reemplazo / motivo | AC |
|---|---|---|---|
| `components/layout/AppSidebar.vue` | se borra | NebulaSidebar (props: arbol, activo; evento de navegacion: supuesto — verificar con HITO-009) | AC-069.1 |
| `components/layout/NavNode.vue` | se borra | sub-pieza interna de NebulaSidebar (niveles hasta tres, AC-024.1) | AC-069.1 |
| `components/layout/AppTopbar.vue` | se borra | NebulaTopbar (migas, busqueda contextual, acciones por props/slots) | AC-069.1 |
| `components/layout/TabStrip.vue` | se borra | NebulaTabStrip (pestañas y grupo ligado a lista madre por props/eventos) | AC-069.1 |
| `components/layout/navTree.ts` | se MUEVE a `data/navTree.ts` (supuesto — verificar) | es dato de ejemplo: se queda en la demo | AC-069.3 |
| `components/layout/` (carpeta) | se elimina al quedar vacia | — | AC-069.1 |
| `App.vue:42-65` | se migra | NebulaAppContainer con slots de titulo y modulos; la hoja movil la resuelve el contenedor (AC-027.4); `.app/.main/.mscrim/.msheet/.mclose` (`:70,71,74-77`) se eliminan; se conservan `.views/.pane` | AC-069.1 |
| `App.vue:11-25` (registro de vistas), `:29-36` (atajos) | se queda | estado propio de la demo (TD-18) | AC-069.3 |
| `views/ProjectsView.vue:136-170` | se migra | NebulaTable + NebulaPagination (HITO-007); columnas por configuracion; celdas por slot (NBadge de estado, UserAvatarStack, NProgress, menu de fila) | AC-069.1 |
| `views/ProjectsView.vue` (orden, filtros, consultas, seleccion, mock) | se queda | estado y datos de la demo | AC-069.3 |
| `views/ProjectFormView.vue:66-105` | se migra el marcado | NebulaForm + NebulaFormSection + NebulaFormField; la vista y su validacion se quedan | AC-069.1, AC-069.3 |
| `components/UserAvatar.vue`, `UserAvatarStack.vue` | se quedan | adaptadores de datos ficticios (leen `userById`) | AC-069.3 |
| `stores/*`, `data/mock.ts`, `utils/*`, resto de `views/*` | se quedan | estado, datos y vistas de la demo | AC-069.3 |

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | Fuente |
|---|---|---|---|
| Estrategia de sustitucion | Un componente (una vista) a la vez, con `npm run typecheck` verde tras cada paso | Reemplazo masivo (no hay forma de aislar una regresion) | plan anterior; US-069 |
| Que prueba la adopcion | Gherkin con `fs` + Playwright + build `NEBULA_DIST=1` + pruebas de aislamiento en `packages/ui/tests/` | Crear infraestructura de pruebas para `apps/demo` (fuera de alcance; ver pregunta 1) | `apps/demo/package.json` (solo `typecheck`); `pipeline.json` etapa `unit` = `npm test -w @nebula/ui` |
| Solape de la tabla local con NebulaTable | Sustituir: la tabla local se elimina | Coexistir (AC-069.1 pide eliminar la copia) | requerimientos.md:1609 |
| Solape UserAvatar/UserAvatarStack con NAvatar/NAvatarStack | Coexistir: son adaptadores de datos de la demo | Convertirlos en componente (AC-069.3 lo prohibe) | requerimientos.md:1611 |
| Nombres N* existentes en la demo | Se conservan hasta HITO-019 | Alias o renombrado aqui (ADR 0021 de HITO-019 lo hace, sin alias) | notas.md (decision del usuario 2026-12-02) |
| `navTree.ts` | Mover a `data/` | Dejarlo en `components/layout/` (la carpeta debe desaparecer) | AC-069.1 |

## Requisitos comunes (US-051, US-052, US-053, US-054, US-055, US-057, US-060, US-070) por componente adoptado

Este hito no crea componentes: los requisitos los cumple y verifica el hito que crea cada uno. Aqui solo se comprueba, en la demo, que la adopcion no los rompe.

| Componente | US-051 densidad | US-052 textos | US-053 cifras/estados | US-054 catalogo | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NebulaSidebar | aplica: se verifica en demo (paso 2.12) | aplica: textos de navegacion llegan por props (TD-21) | no aplica: sin cifras ni estados | no aplica: historia creada en HITO-009 | aplica: axe + lector (2.13) | no aplica: se mide en HITO-009 | no aplica: iconos por prop del arbol | no aplica |
| NebulaTopbar | aplica (2.12) | aplica | no aplica | no aplica: HITO-009 | aplica (2.13) | no aplica | no aplica | no aplica |
| NebulaTabStrip | aplica (2.12) | aplica | no aplica | no aplica: HITO-009 | aplica (2.13) | no aplica | no aplica | no aplica |
| NebulaAppContainer | aplica (2.12) | no aplica: sin textos propios | no aplica | no aplica: HITO-009 | aplica (2.13) | no aplica | no aplica | no aplica |
| NebulaTable | aplica (2.12) | aplica | aplica: cifras tabulares en columnas numericas (2.12) | no aplica: HITO-007 | aplica (2.13) | no aplica | no aplica | no aplica: no formatea (TD-17 es de HITO-002) |
| NebulaForm | aplica (2.12) | aplica | no aplica | no aplica: HITO-006 | aplica (2.13) | no aplica | no aplica | no aplica: HITO-002 |

US-066 (checklist) y US-067: no aplican a este hito (no hay componente nuevo que validar).

## Reglas de gobierno citadas

- 24 px tactil y cuatro tonos: fuente biblia US-051 AC-051.2 (`requerimientos.md:1198-1215`; AC-051.4: 44 px no se exige) y `biblia/notas.md`. ADR 0004 se cita solo para el mecanismo `--density`; superado en 44 px por el ADR 0019 de HITO-001. ADR 0006 superado por ADR 0019. En este hito la demo no define estados nuevos.
- Estilos solo con variables CSS de `@nebula/tokens` en el CSS que quede en `App.vue`, `ProjectsView.vue` y `ProjectFormView.vue` (CLAUDE.md, Stack); `DESIGN.md` no se modifica.
- Sin comentarios en el codigo (`.claude/rules/comentarios.md`).
- Pipeline por increment (`pipeline.json`): build = `npm run typecheck`, theme-check, gherkin, unit = `npm test -w @nebula/ui`, bdd = `npx cucumber-js`, mutation = `npx stryker run stryker-config.json`. La etapa e2e esta deshabilitada: la verificacion funcional usa Playwright con escenarios concretos.

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Preguntas abiertas para el usuario

1. `apps/demo` no tiene pruebas. ¿Se acepta que la adopcion se pruebe con Gherkin (`fs`) + Playwright + build en lugar de pruebas unitarias, y que el 80 % de cobertura y 60 % de mutacion apliquen solo a `packages/ui` (Stryker `mutate` y vitest `coverage.include` no cubren `apps/`)? Supuesto — verificar.
2. ¿«Formulario local» de AC-069.1 es el marcado de `ProjectFormView.vue` (se migra a NebulaForm y la vista se queda)? Supuesto — verificar.
3. ¿`navTree.ts` se mueve a `apps/demo/src/data/navTree.ts`? Supuesto — verificar.
4. Props, eventos y slots de NebulaSidebar/Topbar/TabStrip/AppContainer/Table/Form (arbol, activo, `v-model`, nombres de eventos): los fija el design.md de HITO-006/007/009; los pasos 2.4 a 2.9 los usan como supuesto — verificar y se ajustan a lo realmente exportado.
5. ¿La hoja movil de navegacion (`App.vue:57-65`) la resuelve NebulaAppContainer (AC-027.4)? Supuesto — verificar con HITO-009; si no, queda en la demo como estado propio.
6. ¿Los atajos globales `Ctrl+K` y `T` (`App.vue:29-33`) se quedan en la demo? Supuesto — verificar: el servicio de atajos lo define HITO-009/010/013.
7. Mientras HITO-019 no corra, la demo mezcla `Nebula*` (seis componentes nuevos) con `N*` (resto). ¿Se acepta?
