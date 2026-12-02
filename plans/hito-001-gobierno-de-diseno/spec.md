# Spec — HITO-001 Gobierno de diseño

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Fija las reglas con las que se acepta cualquier componente: el gobierno por ADR de lo que DESIGN.md no cubre, el checklist obligatorio de validación (US-066) y el catálogo de sub-estados (US-067). Es la fundación de los 19 hitos siguientes: casi toda US de componente depende de US-066.

## Comportamiento esperado

- **US-059 — Gobierno de diseño por ADR** (FEAT-015): que todo cambio de diseño que DESIGN.md no cubre se registre en un ADR y lo apruebe yo antes de enmendar DESIGN.md, para que DESIGN.md no se modifique sin autorización.
- **US-066 — Checklist obligatorio de validación** (FEAT-015): un checklist obligatorio y no negociable, derivado de DESIGN.md con métricas generales, que todo componente deba pasar, para validar que cada componente está bien planeado sin escribir un ADR por componente.
- **US-067 — Catálogo de sub-estados** (FEAT-015): que el asistente de la sesión elabore el catálogo de sub-estados que se aplican a los cuatro tonos y que yo lo apruebe, para que cada estado de negocio tenga un tono, un icono y un texto definidos.

## Criterios de aceptacion

- [ ] AC-059.1 (US-059): Cada cambio de diseño que DESIGN.md no cubre se registra en un ADR.
- [ ] AC-059.2 (US-059): Solo Gestión de proyecto autoriza la enmienda a DESIGN.md; sin su aprobación no se enmienda.
- [ ] AC-059.3 (US-059): La implementación no modifica DESIGN.md para justificarse; las ambigüedades se anotan en DEMO-NOTES.md.
- [ ] AC-059.4 (US-059): Un componente que DESIGN.md no define puede incluirse si cumple el checklist obligatorio, sin un ADR por componente.
- [ ] AC-066.1 (US-066): El asistente de la sesión elabora los criterios y el checklist a partir de DESIGN.md, con métricas generales.
- [ ] AC-066.2 (US-066): Gestión de proyecto aprueba los criterios y el checklist antes de que se usen para aceptar componentes.
- [ ] AC-066.3 (US-066): Un componente que no pasa el checklist no se acepta, y la exigencia no se negocia caso por caso.
- [ ] AC-066.4 (US-066): Un componente que no está en DESIGN.md puede incluirse si cumple el checklist.
- [ ] AC-066.5 (US-066): Las reglas de visibilidad de NebulaPagination y NebulaCounterBadge forman parte del checklist para la revisión de Gestión de proyecto.
- [ ] AC-067.1 (US-067): El asistente de la sesión elabora el catálogo completo de sub-estados.
- [ ] AC-067.2 (US-067): Gestión de proyecto aprueba el catálogo de sub-estados.
- [ ] AC-067.3 (US-067): Cada sub-estado del catálogo se asigna a uno de los cuatro tonos; por ejemplo, borrador es información y cancelado es error.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-059: US-066 (el checklist obligatorio que sustituye al ADR por componente).
- US-066: DESIGN.md, de donde el asistente de la sesión deriva los criterios.
- US-067: Ninguna de otras historias.
