# Spec — HITO-001 Gobierno de diseño

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula` (`bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md`, `entendimiento.md`, `notas.md`); agrupamiento propuesto por el planner y confirmado por el usuario.

## Problema

El proyecto necesita reglas escritas y aprobadas con las que se acepta cualquier componente: el gobierno por ADR de lo que `DESIGN.md` no cubre (US-059), el checklist obligatorio de validación (US-066) y el catálogo de sub-estados (US-067). Es la fundación de los 19 hitos siguientes: casi toda US de componente declara «Dependencias: US-066» (por ejemplo `requerimientos.md:124`, `:145`, `:166`). Además, la biblia y `notas.md` fijan cuatro tonos y objetivo táctil de 24 px, y esto contradice documentos aceptados hoy (ADR 0004, 0006, 0010, constitución, `DESIGN.md`); este hito debe dejar esa contradicción registrada y propuesta para su resolución (ADR 0019), sin editar lo aceptado sin aprobación.

## Dependencias de hitos previos

Ninguna: HITO-001 es el primer hito. Precondición comprobable: `git branch --show-current` devuelve `feature/sistema-diseno-nebula`.

## Naturaleza del hito

Hito documental. No crea ni modifica código en `packages/` ni `apps/`. Los entregables son documentos en `docs/` (Diátaxis, `docs/README.md:5-10`), un ADR propuesto y escenarios Gherkin que comprueban la existencia y estructura de esos documentos. Únicas excepciones de herramienta: habilitar la ejecución de steps TypeScript (`cucumber.js`, `package.json` y `package-lock.json` raíz), porque hoy la etapa `bdd` no puede cargarlos; y excluir del `theme-check` la cobertura generada (`bossdream.json > style.vendorExempt`), porque hoy el pipeline falla en su segunda corrida.

## Orden de las historias

US-066, luego US-067, luego US-059. Motivo: US-059 declara dependencia de US-066 (`requerimientos.md:1389`: «el checklist obligatorio que sustituye al ADR por componente»); US-067 no depende de ninguna (`requerimientos.md:1563`).

## Comportamiento esperado

- **US-066 — Checklist obligatorio de validación** (FEAT-015): un checklist obligatorio y no negociable, derivado de `DESIGN.md` con métricas generales, que todo componente debe pasar.
- **US-067 — Catálogo de sub-estados** (FEAT-015): catálogo de sub-estados asignados a los cuatro tonos, cada uno con tono, icono y texto.
- **US-059 — Gobierno de diseño por ADR** (FEAT-015): todo cambio de diseño que `DESIGN.md` no cubre se registra en un ADR y lo aprueba Gestión de proyecto antes de enmendar `DESIGN.md`.

## Criterios de aceptacion

Cada AC se clasifica: **E** = elaboración (se cierra con el documento escrito y verificado), **P** = puerta humana (solo Gestión de proyecto puede cerrarlo; el hito termina con ese AC «pendiente de puerta humana»).

- [ ] AC-066.1 (E): El asistente de la sesión elabora los criterios y el checklist a partir de DESIGN.md, con métricas generales.
- [ ] AC-066.2 (P): Gestión de proyecto aprueba los criterios y el checklist antes de que se usen para aceptar componentes.
- [ ] AC-066.3 (E): Un componente que no pasa el checklist no se acepta, y la exigencia no se negocia caso por caso.
- [ ] AC-066.4 (E): Un componente que no está en DESIGN.md puede incluirse si cumple el checklist.
- [ ] AC-066.5 (E): Las reglas de visibilidad de NebulaPagination y NebulaCounterBadge forman parte del checklist para la revisión de Gestión de proyecto.
- [ ] AC-067.1 (E): El asistente de la sesión elabora el catálogo completo de sub-estados (cada uno con tono, icono y texto, según la historia US-067).
- [ ] AC-067.2 (P): Gestión de proyecto aprueba el catálogo de sub-estados.
- [ ] AC-067.3 (E): Cada sub-estado del catálogo se asigna a uno de los cuatro tonos; por ejemplo, borrador es información y cancelado es error.
- [ ] AC-059.1 (E): Cada cambio de diseño que DESIGN.md no cubre se registra en un ADR (el ADR 0019 es el primer caso aplicado).
- [ ] AC-059.2 (P): Solo Gestión de proyecto autoriza la enmienda a DESIGN.md; sin su aprobación no se enmienda. Parte E: la regla queda escrita y DESIGN.md no se toca. Parte P: la aprobación del ADR 0019.
- [ ] AC-059.3 (E): La implementación no modifica DESIGN.md para justificarse; las ambigüedades se anotan en DEMO-NOTES.md.
- [ ] AC-059.4 (E): Un componente que DESIGN.md no define puede incluirse si cumple el checklist obligatorio, sin un ADR por componente.

## Definicion de «terminado» de este hito

Los AC de tipo E verdes con evidencia; los AC de tipo P (066.2, 067.2, 059.2-aprobacion) registrados como «pendiente de puerta humana». Todos los documentos con estado `propuesto, pendiente de aprobacion de Gestion de proyecto` (fuente: `entendimiento.md:145`, criterios que dependen de documentos por aprobar). El asistente nunca marca una aprobación por sí mismo. Los hitos posteriores citan: «supuesto — verificar: HITO-001 cerrado y checklist aprobado (AC-066.2); si no, detener».

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos. En este hito documental los casos reales son: 3 archivos `.feature` (cucumber en paralelo), la comprobacion de enlaces de los documentos y la suite existente de `packages/ui` como regresion (ver plan, Increment 4).

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (EPIC-001). Cualquier US de otro hito. Aplicar el checklist a componentes concretos (lo hacen los hitos 004 a 018). Editar `DESIGN.md`, la constitución o los ADR 0004/0006/0010: solo tras aprobación explícita del usuario del ADR 0019 y fuera del cierre de este hito.
