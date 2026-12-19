# Spec — HITO-009 Carcasa de aplicación

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula` (`bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md`); agrupamiento propuesto por el planner y confirmado por el usuario.

## Problema

La carcasa de la demo (barra lateral, barra superior, pestañas de trabajo y el marco que las une) vive en `apps/demo/src/components/layout/` y en `App.vue`, acoplada a datos de ejemplo y al estado de la demo (`stores/workspace.ts`, `stores/ui.ts`, `stores/filters.ts`, `data/mock.ts`) y con español fijo. El generador de interfaces del ERP necesita esas piezas como componentes de `@nebulafrw/ui` controlados solo por props, slots, eventos y servicios (AC-050.2, requerimientos.md:1192).

## Comportamiento esperado

- **US-024 — NebulaSidebar** (FEAT-004): barra lateral de navegación con búsqueda, grupos y hasta tres niveles.
- **US-025 — NebulaTopbar** (FEAT-004): barra superior con migas, búsqueda contextual y acciones.
- **US-026 — NebulaTabStrip** (FEAT-004): pestañas de trabajo; los detalles forman un grupo ligado a su lista madre.
- **US-027 — NebulaAppContainer** (FEAT-004, antes NWorkspace): contenedor que une las tres piezas, con espacios propios para el título y para el contenedor de módulos, preconfigurado y con versión móvil.

## Criterios de aceptacion (texto de la biblia)

- [ ] AC-024.1 (US-024, requerimientos.md:624): NebulaSidebar ofrece búsqueda, grupos y hasta tres niveles.
- [ ] AC-024.2 (US-024, :625): cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-025.1 (US-025, :644): NebulaTopbar ofrece migas, búsqueda contextual y acciones.
- [ ] AC-025.2 (US-025, :645): requisitos comunes y checklist.
- [ ] AC-026.1 (US-026, :664): NebulaTabStrip muestra pestañas de trabajo con grupos ligados a su lista madre.
- [ ] AC-026.2 (US-026, :665): requisitos comunes y checklist.
- [ ] AC-027.1 (US-027, :684): NebulaAppContainer une la barra lateral, la barra superior y las pestañas.
- [ ] AC-027.2 (US-027, :685): espacios propios para el título y para el contenedor de módulos.
- [ ] AC-027.3 (US-027, :686): viene preconfigurado: al juntar NebulaSidebar, NebulaTopbar y NebulaTabStrip dentro del contenedor quedan conectados sin configuración adicional.
- [ ] AC-027.4 (US-027, :687): tiene versión móvil.
- [ ] AC-027.5 (US-027, :688): requisitos comunes y checklist.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
- [ ] Cada componente: cobertura 80 % y mutación 60 % sobre todo el código nuevo (AC-056.1, requerimientos.md:1324), sin exención de presentación/UI.

## Fuera de alcance

- Sustituir `AppSidebar`, `AppTopbar`, `TabStrip` y `App.vue` en la demo y borrar lo viejo: lo hace HITO-011 (US-050 y US-069, sin alias). Este hito NO modifica `apps/demo`.
- Notificaciones, menú de usuario, cambio de tema y datos de proyectos/clientes: son contenido de la aplicación, entran por slots y eventos, no se mueven a la librería.
- NebulaBreadcrumb (US-023, HITO-010): el Topbar trae sus propias migas simples; HITO-010 decide si las sustituye por NebulaBreadcrumb.
- Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticación y lógica de negocio.

## Dependencias de hitos previos

HITO-001, HITO-002, HITO-003 — detener si no están cerrados. Precondiciones comprobables:
- HITO-001 (US-066): existen `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md`, y el checklist está aprobado por Gestión de proyecto (AC-066.2). Si no, detener.
- HITO-002 (US-051, US-052, US-053, US-060, US-070): modo compacto por `data-density` (`--density` es informativo) con `--tap` a 24 px, `useI18n` y diccionarios es/en, clase `.n-num`, iconos Lucide por `@lucide/vue` con `registerIcons`, cargador de `.vue` para cucumber (paso 1.0). HITO-001 paso 1.0 aporta `tsx`.
- HITO-003 (US-054 a US-057): `packages/ui/vitest.config.ts` usa happy-dom (hoy `environment: 'jsdom'`, vitest.config.ts:9, y happy-dom no está instalado), `@vue/test-utils`, Histoire 1.0.0-beta.2, `@playwright/test`, `@axe-core/playwright`, Stryker apuntando también a `src/components/**`, comando de presupuesto de peso y workflow de CI para capturas.
- Comprobación al iniciar: `npm test -w @nebulafrw/ui` y `npm run typecheck` en verde y los archivos anteriores existentes.

## Dependencias internas entre increments

US-024, US-025 y US-026 son independientes entre sí; US-027 depende de las tres (requerimientos.md:680). Orden: US-024, US-025, US-026, US-027, QA Increment.
