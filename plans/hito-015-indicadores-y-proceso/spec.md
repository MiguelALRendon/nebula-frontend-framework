# Spec — HITO-015 Indicadores y proceso

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Indicador clave, línea de tiempo, etapas de documento, historial de aprobaciones, comparación de valores, flujo de actividad e hilo de comentarios.

## Comportamiento esperado

- **US-043 — Indicador clave y línea de tiempo** (FEAT-008): NebulaStat y NebulaTimeline, para mostrar indicadores clave y la secuencia de eventos de un registro.
- **US-044 — Etapas de documento e historial de aprobaciones** (FEAT-008): NebulaStatusPipeline y NebulaApprovalTrail, para seguir las etapas de un documento y su historial de aprobaciones.
- **US-045 — Comparación de valores y flujo de actividad** (FEAT-008): NebulaDiffViewer y NebulaActivityFeed, para comparar cambios de un registro y revisar la actividad reciente.
- **US-046 — Hilo de comentarios** (FEAT-008): NebulaCommentThread, un hilo de comentarios, para conversar sobre un registro con menciones, respuestas y adjuntos.

## Criterios de aceptacion

- [ ] AC-043.1 (US-043): NebulaStat muestra un indicador clave con valor, tendencia, comparación y sparkline, con cifras tabulares.
- [ ] AC-043.2 (US-043): NebulaTimeline muestra una línea de tiempo vertical con nodos por tipo.
- [ ] AC-043.3 (US-043): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-044.1 (US-044): NebulaStatusPipeline muestra las etapas de un documento y resalta la actual.
- [ ] AC-044.2 (US-044): NebulaApprovalTrail muestra el historial de aprobaciones con responsable, fecha y decisión.
- [ ] AC-044.3 (US-044): Las etapas, los estados y su mapeo a sub-estados y tonos los define el consumidor; la librería no conoce estados como «borrador», «aprobado» o «pagado».
- [ ] AC-044.4 (US-044): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-045.1 (US-045): NebulaDiffViewer compara valores antes y después, campo por campo.
- [ ] AC-045.2 (US-045): NebulaActivityFeed muestra el flujo de actividad agrupado por día.
- [ ] AC-045.3 (US-045): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-046.1 (US-046): NebulaCommentThread muestra comentarios con menciones, respuestas y adjuntos.
- [ ] AC-046.2 (US-046): Los adjuntos de NebulaCommentThread vienen activados por defecto y pueden desactivarse.
- [ ] AC-046.3 (US-046): NebulaCommentThread solo muestra estados y avisa con eventos; la aplicación guarda y persiste los adjuntos.
- [ ] AC-046.4 (US-046): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-043: US-066 y los requisitos comunes de US-051 a US-057.
- US-044: US-066 y los requisitos comunes de US-051 a US-057.
- US-045: US-066 y los requisitos comunes de US-051 a US-057.
- US-046: US-066 y los requisitos comunes de US-051 a US-057.
