# Spec — HITO-017 Componentes complejos I

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula` (`requerimientos.md:1423` US-061 y `:1446` US-062); agrupamiento propuesto por el planner.

## Problema

El generador de interfaces del ERP necesita cinco componentes de mayor complejidad: diagrama de Gantt, agenda de recursos, organigrama, editor de texto enriquecido y editor de flujos. Sin ellos cada proyecto los construye por su cuenta. Tres de los cinco (Gantt, texto enriquecido, flujos) suelen requerir bibliotecas pesadas que no deben engordar a quien solo importa un boton (`entendimiento.md:108`, AC-057.4).

## Comportamiento esperado

- **US-061 — Gantt, agenda de recursos y organigrama** (FEAT-017): NebulaGanttChart, NebulaResourceScheduler y NebulaOrgChart, para planear proyectos y recursos con componentes reutilizables.
- **US-062 — Editor de texto enriquecido y editor de flujos** (FEAT-017): NebulaRichTextEditor y NebulaFlowEditor, para editar texto con formato y dibujar flujos sin construir esos editores en cada proyecto.

## Criterios de aceptacion

- [ ] AC-061.1 (US-061): NebulaGanttChart muestra un diagrama de Gantt con dependencias y arrastre.
- [ ] AC-061.2 (US-061): NebulaResourceScheduler muestra una agenda de recursos por día o por semana.
- [ ] AC-061.3 (US-061): NebulaOrgChart muestra un organigrama jerárquico.
- [ ] AC-061.4 (US-061): NebulaGanttChart envuelve su biblioteca externa pesada, la viste con los tokens, la mantiene dentro de @nebulafrw/ui y la carga de forma diferida.
- [ ] AC-061.5 (US-061): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-062.1 (US-062): NebulaRichTextEditor ofrece un editor de texto enriquecido.
- [ ] AC-062.2 (US-062): NebulaFlowEditor ofrece un editor visual de flujos.
- [ ] AC-062.3 (US-062): NebulaRichTextEditor y NebulaFlowEditor envuelven su biblioteca externa pesada, la visten con los tokens, la mantienen dentro de @nebulafrw/ui y la cargan de forma diferida.
- [ ] AC-062.4 (US-062): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

### Interpretacion medible de AC-061.4 (cubre la rama alterna del Gantt)

La biblioteca del Gantt se decide con una puerta medible (design.md, «Puerta del Gantt»). Si `frappe-gantt` pasa, AC-061.4 se cumple literalmente. Si no pasa, el Gantt es SVG/HTML propio y no hay biblioteca externa que envolver: AC-061.4 se cumple en lo que sigue aplicando (carga diferida de la implementacion propia por su punto de entrada, estilos solo con tokens, todo dentro de `@nebulafrw/ui`) y el texto «envuelve su biblioteca externa» queda como no aplicable, registrado en el ADR 0023. Esta interpretacion es una pregunta abierta para el usuario (design.md, pregunta 1).

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
- [ ] Cobertura 80 % y mutacion 60 % sobre todo el codigo nuevo o modificado, presentacion incluida (decision del usuario, `biblia/notas.md`; AC-056.1).

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito. Edicion de dependencias del Gantt (crear o borrar flechas), arrastre y redimensionado de eventos de la agenda y tipos de nodo de negocio del editor de flujos: la biblia no los pide (ver preguntas abiertas 4, 5 y 7). Estados de negocio con cuatro tonos (US-053/US-067): ningun AC de este hito define estados.

## Dependencias de hitos previos

Detener el hito si alguna precondicion no se cumple (cada una se comprueba en el paso 1.1 y 2.1 del plan):

- HITO-001 cerrado y checklist aprobado (AC-066.2): existen `docs/catalog/checklist-validacion-componentes.md` y la carpeta `docs/catalog/registro-validacion/`. Supuesto — verificar.
- HITO-002 cerrado: existen `useI18n`/`extendDictionary` (`packages/ui/src/utils/i18n.ts`), la clase `.n-num` en `packages/tokens/css/base.css`, el mecanismo de densidad `--density`/`data-density`, la migracion a `@lucide/vue` y el formato regional. Supuesto — verificar con grep.
- HITO-003 cerrado: happy-dom y `@vue/test-utils` en `packages/ui/vitest.config.ts` (hoy `:9` usa jsdom y happy-dom no esta instalado), Histoire 1.0.0-beta.2, `@playwright/test`, `@axe-core/playwright`, `e2e/matrix.ts` (`buildMatrix()`), `e2e/a11y.ts` (`auditStory`), `scripts/measure-entry-weight.mjs`, `packages/ui/perf-entries.json`, `packages/ui/perf-budget.json`, Stryker apuntando a `src/components/**` y el workflow de capturas en CI. Supuesto — verificar.
- Precondiciones tecnicas: HITO-002 deja el cargador `tests/support/vue-sfc.cjs`; HITO-013 el servicio de capas (`packages/ui/src/utils/layers.ts`); HITO-016 las entradas multiples (`packages/ui/lib-entries.ts`), a las que este hito solo agrega las suyas. Supuesto — verificar.
- US-061 y US-062: US-066 y los requisitos comunes de US-051 a US-057 (`requerimientos.md:1432,1455`). Orden interno: US-061 antes que US-062 solo por conveniencia; no hay dependencia funcional entre ambas.
