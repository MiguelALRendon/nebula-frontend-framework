# Spec — HITO-018 Componentes complejos II

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Tablas virtualizada, dinámica y de renglones editables, tablero de widgets y paleta de comandos.

## Comportamiento esperado

- **US-063 — Tablas virtualizada, dinámica y de renglones editables** (FEAT-017): NebulaVirtualTable, NebulaPivotTable y NebulaEditableLineGrid, para trabajar con miles de filas, resúmenes dinámicos y líneas de factura u orden.
- **US-064 — Tablero de widgets y paleta de comandos** (FEAT-017): NebulaWidgetBoard y NebulaCommandPalette, para reorganizar paneles y llegar a una vista o acción desde el teclado.

## Criterios de aceptacion

- [ ] AC-063.1 (US-063): NebulaVirtualTable muestra una tabla virtualizada para miles de filas.
- [ ] AC-063.2 (US-063): NebulaPivotTable muestra una tabla dinámica.
- [ ] AC-063.3 (US-063): NebulaEditableLineGrid muestra una rejilla de renglones editable para líneas de factura u orden, que se editan en la rejilla.
- [ ] AC-063.4 (US-063): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-064.1 (US-064): NebulaWidgetBoard permite reorganizar los widgets solo en modo de edición explícito.
- [ ] AC-064.2 (US-064): NebulaCommandPalette busca vistas y acciones de navegación y no busca registros.
- [ ] AC-064.3 (US-064): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-063: US-066 y los requisitos comunes de US-051 a US-057.
- US-064: US-066 y los requisitos comunes de US-051 a US-057.
