# Spec — HITO-011 Extracción y adopción por la demo

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula` (`requerimientos.md:73` FEAT-011, `:1178` US-050, `:1596` US-069).

## Problema

Los componentes de la carcasa (barra lateral, barra superior, pestañas de trabajo, contenedor de aplicación) y la tabla se crean en HITO-006, HITO-007 y HITO-009. Este hito NO los crea: comprueba que están en la librería y que se controlan solo con props, slots y servicios (US-050), y sustituye en `apps/demo` las copias locales por los componentes reales, sin alias (US-069). La demo conserva sus datos de ejemplo, sus vistas y su estado propio.

Estado verificado del repositorio al redactar (2026-12-02):
- `packages/ui/src/index.ts` aun no exporta ningun componente `Nebula*` salvo `NebulaProvider` (grep `Nebula` en el archivo).
- Copias locales de la demo: `apps/demo/src/components/layout/AppSidebar.vue`, `AppTopbar.vue`, `NavNode.vue`, `TabStrip.vue` (y el dato `navTree.ts`). La carcasa inline esta en `apps/demo/src/App.vue:42-65`. La tabla local es `<table class="tbl">` en `apps/demo/src/views/ProjectsView.vue:137`. El formulario es la vista `apps/demo/src/views/ProjectFormView.vue` (`<form class="page">` en `:66`).

## Dependencias de hitos previos

Detener la implementacion si alguna no esta cerrada:
- HITO-001, HITO-002, HITO-003: checklist `docs/catalog/checklist-validacion-componentes.md` aprobado (AC-066.2), diccionario inyectable y densidad (HITO-002), happy-dom + @vue/test-utils, Histoire 1.0.0-beta.2, @playwright/test, @axe-core/playwright y Stryker sobre `src/components/**` (HITO-003). Comprobable: `grep -n "happy-dom" packages/ui/vitest.config.ts`.
- HITO-006 (US-012 NebulaForm), HITO-007 (US-015 NebulaTable), HITO-009 (US-024 a US-027). Comprobable: `grep -cE "export \{ default as Nebula(Form|FormSection|FormField|Table|Pagination|Sidebar|Topbar|TabStrip|AppContainer) \}" packages/ui/src/index.ts` devuelve 9.

Dependencias por historia (biblia):
- US-050: US-015; US-024; US-025; US-026; US-027.
- US-069: US-012; US-015; US-024; US-025; US-026; US-050 (la extraccion se verifica primero).

## Comportamiento esperado

- **US-050 — Extraer la carcasa y la tabla de la demo** (FEAT-011): NebulaSidebar, NebulaTopbar, NebulaTabStrip, NebulaAppContainer y NebulaTable viven en la librería, sin datos de ejemplo ni estado compartido de la demo, y se controlan solo con props, slots y servicios.
- **US-069 — Adopción de los componentes por la demo** (FEAT-011): la demo usa los componentes nuevos en lugar de sus copias locales, para que valide visualmente los componentes reales.

## Criterios de aceptacion

- [ ] AC-050.1 (US-050): NebulaSidebar, NebulaTopbar, NebulaTabStrip, NebulaAppContainer y NebulaTable están en @nebulafrw/ui.
- [ ] AC-050.2 (US-050): Estos cinco componentes se controlan por props, slots y servicios, sin importar datos de ejemplo ni el estado compartido de la demo.
- [ ] AC-069.1 (US-069): La demo elimina sus copias locales de la barra lateral, las pestañas, la barra superior, la tabla y el formulario.
- [ ] AC-069.2 (US-069): La demo usa los nuevos componentes con sus nombres reales, sin alias.
- [ ] AC-069.3 (US-069): Los adaptadores de datos ficticios, las vistas, los datos de ejemplo y el estado propio de la demo se quedan en la demo y no se convierten en componentes.

Interpretacion de AC-069.1 (supuesto — verificar con el usuario): «copia local del formulario» es el marcado `<form>` + `NCard` de `ProjectFormView.vue`, que se reemplaza por NebulaForm y NebulaFormSection (las `NCard` quedan como superficie); la vista `ProjectFormView.vue` se conserva (AC-069.3: las vistas se quedan). Los `<form>` en linea de `ActivityView.vue` y `ProjectDetailView.vue` y la matriz `<table>` de `KitView.vue` quedan fuera.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
- [ ] `apps/demo` no tiene pruebas ni script de test (`apps/demo/package.json` solo declara `typecheck`; `tests/` no existe). La adopcion se prueba con: (a) `npm run typecheck`; (b) `NEBULA_DIST=1 npm run build -w @nebulafrw/demo`; (c) escenarios Gherkin con `fs` en `tests/features/hito-011-us-069.feature`; (d) Playwright sobre la demo en `http://localhost:5173` (`apps/demo/vite.config.ts:21`); (e) pruebas de aislamiento de la libreria en `packages/ui/tests/`.

## Fuera de alcance

Crear o modificar los componentes (los entregan HITO-006/007/009; si falta algo se reabre ese hito; incluye no migrar las migas de NebulaTopbar a NebulaBreadcrumb, plan 1.12), adoptar `NebulaStat` (nace en HITO-015) u otros componentes de hitos posteriores, renombrar los 25 componentes existentes (HITO-019: la demo sigue importando `NButton`, `NField`, etc. con su nombre actual), RTL, motor del generador, backend, autenticacion y logica de negocio (EPIC-001). Cualquier US de otro hito.
