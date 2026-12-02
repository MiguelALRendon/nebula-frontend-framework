# Spec — HITO-007 Tablas y filtros

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Convierte la tabla de la demo en NebulaTable genérica y añade paginación, barra de herramientas, selector de columnas, chips de filtro y constructor de consultas.

## Comportamiento esperado

- **US-015 — Tabla genérica** (FEAT-003): NebulaTable, una tabla genérica, para mostrar registros en filas y columnas sin armar una tabla en cada pantalla.
- **US-016 — Paginación y barra de herramientas de tabla** (FEAT-003): NebulaPagination y NebulaTableToolbar, para paginar y filtrar los registros de una tabla.
- **US-017 — Selector de columnas y chips de filtro** (FEAT-003): NebulaColumnChooser y NebulaFilterChips, para dejar que la persona elija qué columnas ve y qué filtros están activos.
- **US-018 — Constructor de consultas** (FEAT-003): NebulaQueryBuilder, un constructor visual de consultas, para armar consultas con condiciones combinadas sin escribirlas a mano.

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

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-015: US-066 y los requisitos comunes de US-051 a US-057; la tabla que hoy vive en la demo y que esta historia convierte en componente.
- US-016: US-066 y los requisitos comunes de US-051 a US-057.
- US-017: US-066 y los requisitos comunes de US-051 a US-057.
- US-018: US-066 y los requisitos comunes de US-051 a US-057.
