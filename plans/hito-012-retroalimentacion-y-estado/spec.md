# Spec — HITO-012 Retroalimentación y estado

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Alerta, banner y resultado; confirmación y petición de dato; indicadores de estado, contador, etiqueta y chip; esqueletos prearmados y progreso circular; centro de notificaciones.

## Comportamiento esperado

- **US-030 — Alerta, banner y resultado** (FEAT-005): NebulaAlert, NebulaBanner y NebulaResult, para avisar a la persona del resultado de una operación.
- **US-031 — Confirmación y petición de dato** (FEAT-005): NebulaConfirm y NebulaPrompt, para confirmar una acción o pedir un dato antes de continuar.
- **US-032 — Indicadores de estado, contador, etiqueta y chip** (FEAT-005): NebulaStatusDot, NebulaCounterBadge, NebulaTag y NebulaChip, para indicar estados y contadores con icono y texto, y no solo con color.
- **US-033 — Esqueletos prearmados y progreso circular** (FEAT-005): NebulaSkeletonGroup y NebulaProgressRing, para mostrar la carga y el avance mientras llega la información.
- **US-034 — Centro de notificaciones** (FEAT-005): NebulaNotificationCenter, una bandeja de notificaciones, para consultar los avisos recibidos y distinguir los leídos de los no leídos.

## Criterios de aceptacion

- [ ] AC-030.1 (US-030): NebulaAlert muestra un mensaje en línea con tono, icono, texto y acción; el tono es uno de los cuatro: éxito, información, advertencia o error.
- [ ] AC-030.2 (US-030): NebulaBanner muestra un aviso global fijo en la parte superior que la persona puede descartar.
- [ ] AC-030.3 (US-030): NebulaResult muestra pantallas de resultado para éxito, 403, 404, 500 y sin conexión.
- [ ] AC-030.4 (US-030): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-031.1 (US-031): NebulaConfirm muestra un diálogo de confirmación como servicio, con promesa.
- [ ] AC-031.2 (US-031): NebulaPrompt muestra un diálogo que pide un dato antes de continuar.
- [ ] AC-031.3 (US-031): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-032.1 (US-032): NebulaStatusDot muestra un punto de estado con texto, por ejemplo en línea, ocupado o desconectado.
- [ ] AC-032.2 (US-032): NebulaCounterBadge muestra un contador sobre un icono; con un valor mayor que 99 muestra «99+».
- [ ] AC-032.3 (US-032): La regla de visibilidad de NebulaCounterBadge, por ejemplo con valor 0, la fija el asistente de la sesión. La fija con el criterio de buenas prácticas de código y accesibilidad, y Gestión de proyecto la revisa dentro del checklist obligatorio.
- [ ] AC-032.4 (US-032): NebulaTag muestra una etiqueta de categoría sobre los cuatro tonos y NebulaChip muestra una etiqueta seleccionable o removible.
- [ ] AC-032.5 (US-032): NebulaStatusDot, NebulaTag y NebulaChip muestran el estado como sub-estado sobre uno de los cuatro tonos, con icono y texto, y no solo con color.
- [ ] AC-032.6 (US-032): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-033.1 (US-033): NebulaSkeletonGroup muestra esqueletos prearmados para lista, tarjeta, tabla y formulario.
- [ ] AC-033.2 (US-033): NebulaProgressRing muestra un progreso circular con el valor al centro.
- [ ] AC-033.3 (US-033): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-034.1 (US-034): NebulaNotificationCenter muestra una bandeja de notificaciones y distingue las leídas de las no leídas.
- [ ] AC-034.2 (US-034): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-030: US-066 y los requisitos comunes de US-051 a US-057.
- US-031: US-066 y los requisitos comunes de US-051 a US-057.
- US-032: US-066 y los requisitos comunes de US-051 a US-057.
- US-033: US-066 y los requisitos comunes de US-051 a US-057.
- US-034: US-066 y los requisitos comunes de US-051 a US-057.
