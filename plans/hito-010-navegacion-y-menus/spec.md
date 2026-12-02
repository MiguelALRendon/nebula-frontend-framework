# Spec — HITO-010 Navegación y menús

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Pestañas internas, migas, pasos y acordeón; menú desplegable, botón dividido y enlace; encabezado de página y navegación por anclas.

## Comportamiento esperado

- **US-023 — Pestañas internas, migas, pasos y acordeón** (FEAT-004): NebulaTabs, NebulaBreadcrumb, NebulaSteps y NebulaAccordion, para organizar el contenido de una pantalla en pestañas, rutas, pasos y secciones plegables.
- **US-028 — Menú desplegable, botón dividido y enlace** (FEAT-004): NebulaDropdown, NebulaSplitButton y NebulaLink, para ofrecer menús, acciones alternativas y enlaces con el estilo del sistema.
- **US-029 — Encabezado de página y navegación por anclas** (FEAT-004): NebulaPageHeader y NebulaAnchorNav, para dar contexto a una pantalla y moverse entre las secciones de una página larga.

## Criterios de aceptacion

- [ ] AC-023.1 (US-023): NebulaTabs muestra pestañas internas con indicador líquido y paneles.
- [ ] AC-023.2 (US-023): NebulaBreadcrumb muestra la ruta de navegación y se colapsa en móvil.
- [ ] AC-023.3 (US-023): NebulaSteps muestra un asistente por pasos con los estados completado, actual y con error.
- [ ] AC-023.4 (US-023): NebulaAccordion muestra secciones plegables con apertura elástica.
- [ ] AC-023.5 (US-023): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-028.1 (US-028): NebulaDropdown muestra un botón que abre un menú de vidrio anclado.
- [ ] AC-028.2 (US-028): NebulaSplitButton muestra una acción principal y un menú de alternativas.
- [ ] AC-028.3 (US-028): NebulaLink muestra un enlace con el estilo del sistema, foco visible e indicador de enlace externo.
- [ ] AC-028.4 (US-028): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-029.1 (US-029): NebulaPageHeader muestra el título, el estado, las acciones y las migas de una pantalla.
- [ ] AC-029.2 (US-029): NebulaAnchorNav muestra un índice lateral que sigue las secciones de una página larga.
- [ ] AC-029.3 (US-029): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-023: US-066 y los requisitos comunes de US-051 a US-057.
- US-028: US-066 y los requisitos comunes de US-051 a US-057.
- US-029: US-066 y los requisitos comunes de US-051 a US-057.
