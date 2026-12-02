# Spec — HITO-020 Publicación y guías

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Empaquetado y publicación de @nebula/tokens y @nebula/ui en el registro npm público con Changesets, y guías y manuales públicos.

## Comportamiento esperado

- **US-058 — Empaquetado y publicación** (FEAT-016): que @nebula/tokens y @nebula/ui se publiquen en el registro npm público con licencia MIT, para actualizar la dependencia del generador con versiones controladas.
- **US-068 — Guías y manuales públicos** (FEAT-016): guías y manuales en este repositorio para armar componentes siguiendo un procedimiento, para armar componentes sin depender de quien construyó la librería.

## Criterios de aceptacion

- [ ] AC-058.1 (US-058): @nebula/tokens y @nebula/ui se publican en el registro npm público con licencia MIT desde la integración continua, solo tras aprobación.
- [ ] AC-058.2 (US-058): Cada cambio entra por pull request con commit convencional y un Changeset, con el pipeline en verde.
- [ ] AC-058.3 (US-058): Un cambio de props, eventos, slots, servicios, directivas o nombres de tokens se publica como cambio mayor; un ajuste solo de valores de tokens se publica como cambio menor.
- [ ] AC-058.4 (US-058): Si el scope @nebula está ocupado en npm, se publica con otro nombre definido mediante un ADR antes de la primera publicación.
- [ ] AC-068.1 (US-068): El repositorio incluye guías y manuales públicos para armar componentes después de la publicación.
- [ ] AC-068.2 (US-068): Las guías están dirigidas a cualquier usuario de la librería publicada, y no solo al generador de interfaces del ERP.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-058: US-056 (el pipeline en verde con los umbrales de pruebas); US-066 (el checklist obligatorio).
- US-068: US-058 (la publicación de la librería).
