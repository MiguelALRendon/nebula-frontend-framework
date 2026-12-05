# Spec — HITO-007 Tablas y filtros

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; agrupamiento propuesto por el planner.

## Problema

La tabla de la demo (`apps/demo/src/views/ProjectsView.vue:136-161`, con paginador en `:164-170` y constructor de condiciones plano, sin grupos, en `:120-131`) vive acoplada a los datos y estados de la demo (entendimiento.md:141). El generador de interfaces necesita componentes genericos para mostrar registros, paginarlos, filtrarlos, elegir columnas y armar consultas. Este hito entrega seis componentes nuevos: NebulaTable, NebulaPagination, NebulaTableToolbar, NebulaColumnChooser, NebulaFilterChips y NebulaQueryBuilder.

## Comportamiento esperado

- **US-015 — Tabla generica** (FEAT-003): NebulaTable recibe columnas y filas por props y no conoce modelos de negocio (entendimiento.md:109).
- **US-016 — Paginacion y barra de herramientas de tabla** (FEAT-003): NebulaPagination y NebulaTableToolbar.
- **US-017 — Selector de columnas y chips de filtro** (FEAT-003): NebulaColumnChooser y NebulaFilterChips. La persistencia la hace la aplicacion, no el componente.
- **US-018 — Constructor de consultas** (FEAT-003): NebulaQueryBuilder con grupos Y/O anidados.

## Criterios de aceptacion

- [ ] AC-015.1 (US-015): NebulaTable ofrece orden, selección múltiple, acciones por fila, encabezados, cabecera fija, totales y filas expandibles.
- [ ] AC-015.2 (US-015): En móvil, NebulaTable se presenta como vista de tarjetas.
- [ ] AC-015.3 (US-015): NebulaTable muestra los importes y las cantidades con cifras tabulares alineadas a la derecha.
- [ ] AC-015.4 (US-015): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-016.1 (US-016): NebulaPagination ofrece páginas, tamaño de página y salto directo, y la paginación simple ofrece 5, 8 o 12 filas por página.
- [ ] AC-016.2 (US-016): La regla de visibilidad de NebulaPagination cuando hay menos filas que el tamaño de página mínimo (5) la fija el asistente de la sesión. La fija con el criterio de buenas prácticas de código y accesibilidad, y Gestión de proyecto la revisa dentro del checklist obligatorio.
- [ ] AC-016.3 (US-016): NebulaTableToolbar ofrece búsqueda, filtros rápidos, acciones masivas y selector de densidad.
- [ ] AC-016.4 (US-016): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-017.1 (US-017): NebulaColumnChooser permite mostrar, ocultar y reordenar columnas.
- [ ] AC-017.2 (US-017): NebulaColumnChooser avisa con eventos la elección de columnas y la aplicación la persiste.
- [ ] AC-017.3 (US-017): NebulaFilterChips muestra los filtros activos como etiquetas que se pueden quitar.
- [ ] AC-017.4 (US-017): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-018.1 (US-018): NebulaQueryBuilder permite armar consultas con grupos Y/O anidados.
- [ ] AC-018.2 (US-018): En móvil, lo que no cabe en NebulaQueryBuilder se muestra a pantalla completa o, en contenedores pequeños, en una ventana emergente.
- [ ] AC-018.3 (US-018): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo (`fileParallelism`), Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
- [ ] Cobertura 80 % y mutacion 60 % sobre todo el codigo nuevo (los seis `.vue` incluidos; sin exencion de presentacion/UI), pruebas con happy-dom y @vue/test-utils.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Adoptar los componentes en la demo y borrar su tabla (HITO-011, US-050). Virtualizacion de miles de filas (NebulaVirtualTable, otro hito). Renombrar componentes existentes (HITO-019). Cualquier US de otro hito.

## Dependencias de hitos previos

Detener la implementacion si alguna no esta cerrada:
- HITO-001 (US-066, US-067): existen `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md` y el checklist esta aprobado (AC-066.2). Comprobable: ambos archivos existen y el registro de aprobacion esta en el checklist.
- HITO-002 (US-051, US-052, US-053, US-060, US-070): existen la densidad por `data-density` (con `--tap`; `--density` es informativo), `useI18n`, la clase `.n-num`, el registro de iconos sobre `@lucide/vue`, `useRegion`/`formatNumber`/`formatDate` y el cargador `.vue` de cucumber (paso 1.0). Comprobable: paso 0.1 de `plan.md`.
- HITO-003 (US-054, US-055, US-056, US-057): happy-dom y @vue/test-utils instalados (hoy `packages/ui/vitest.config.ts:9` usa `jsdom` y happy-dom no esta instalado), Histoire 1.0.0-beta.2, @playwright/test, @axe-core/playwright, Stryker apuntando tambien a `packages/ui/src/components/**`, medicion de peso por punto de entrada y workflow de CI para capturas. Comprobable: `grep -n "happy-dom" packages/ui/vitest.config.ts`, `stryker-config.json` incluye `components` y existen los scripts `perf` y `check:changed`.
- HITO-004 (US-003, US-005): `NebulaNumberInput` (valores numericos del constructor) y `NebulaSearchInput` (busqueda de la barra) exportados. Comprobable: paso 0.2 de `plan.md`.

Dependencias por historia:
- US-015: US-066 y requisitos comunes US-051 a US-057 (via los hitos anteriores); la tabla de la demo es referencia visual, no se mueve.
- US-016, US-017, US-018: US-066 y requisitos comunes US-051 a US-057.
- Internas: US-015 primero (NebulaTable define el modelo de columnas `TableColumn` que reutilizan NebulaColumnChooser y NebulaTableToolbar); US-016 antes de US-017 (el selector de densidad de la barra y los chips conviven en los flujos); US-018 al final (compone los controles existentes y `NebulaNumberInput` dentro de un panel propio).
