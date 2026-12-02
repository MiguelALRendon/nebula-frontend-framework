# Spec — HITO-017 Componentes complejos I

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Diagrama de Gantt, agenda de recursos, organigrama, editor de texto enriquecido y editor de flujos.

## Comportamiento esperado

- **US-061 — Gantt, agenda de recursos y organigrama** (FEAT-017): NebulaGanttChart, NebulaResourceScheduler y NebulaOrgChart, para planear proyectos y recursos con componentes reutilizables.
- **US-062 — Editor de texto enriquecido y editor de flujos** (FEAT-017): NebulaRichTextEditor y NebulaFlowEditor, para editar texto con formato y dibujar flujos sin construir esos editores en cada proyecto.

## Criterios de aceptacion

- [ ] AC-061.1 (US-061): NebulaGanttChart muestra un diagrama de Gantt con dependencias y arrastre.
- [ ] AC-061.2 (US-061): NebulaResourceScheduler muestra una agenda de recursos por día o por semana.
- [ ] AC-061.3 (US-061): NebulaOrgChart muestra un organigrama jerárquico.
- [ ] AC-061.4 (US-061): NebulaGanttChart envuelve su biblioteca externa pesada, la viste con los tokens, la mantiene dentro de @nebula/ui y la carga de forma diferida.
- [ ] AC-061.5 (US-061): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-062.1 (US-062): NebulaRichTextEditor ofrece un editor de texto enriquecido.
- [ ] AC-062.2 (US-062): NebulaFlowEditor ofrece un editor visual de flujos.
- [ ] AC-062.3 (US-062): NebulaRichTextEditor y NebulaFlowEditor envuelven su biblioteca externa pesada, la visten con los tokens, la mantienen dentro de @nebula/ui y la cargan de forma diferida.
- [ ] AC-062.4 (US-062): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-061: US-066 y los requisitos comunes de US-051 a US-057.
- US-062: US-066 y los requisitos comunes de US-051 a US-057.
