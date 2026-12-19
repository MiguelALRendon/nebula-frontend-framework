# Spec — HITO-012 Retroalimentación y estado

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula` (`bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:737-841`); agrupamiento propuesto por el planner y confirmado por el usuario.

## Problema

La libreria `@nebulafrw/ui` solo avisa con toasts efimeros (`packages/ui/src/stores/toasts.ts:10-14`, `ToastHost.vue`) y con `NBadge`. Faltan los componentes con los que el generador de interfaces del ERP informa el resultado de una operacion de forma persistente (alerta, banner, pantalla de resultado), pide confirmacion o un dato antes de continuar, indica estados y contadores sin depender del color, muestra carga y avance, y deja consultar los avisos ya recibidos. Cada componente nuevo se llama `Nebula*` desde su primer commit.

## Comportamiento esperado

- **US-030 — Alerta, banner y resultado** (FEAT-005): NebulaAlert, NebulaBanner y NebulaResult, para avisar a la persona del resultado de una operacion.
- **US-031 — Confirmacion y peticion de dato** (FEAT-005): NebulaConfirm y NebulaPrompt, para confirmar una accion o pedir un dato antes de continuar; se invocan como servicio y devuelven una promesa.
- **US-032 — Indicadores de estado, contador, etiqueta y chip** (FEAT-005): NebulaStatusDot, NebulaCounterBadge, NebulaTag y NebulaChip, para indicar estados y contadores con icono y texto, y no solo con color.
- **US-033 — Esqueletos prearmados y progreso circular** (FEAT-005): NebulaSkeletonGroup y NebulaProgressRing, para mostrar la carga y el avance mientras llega la informacion.
- **US-034 — Centro de notificaciones** (FEAT-005): NebulaNotificationCenter, una bandeja de notificaciones con historial propio (aparte del ciclo de vida del toast), para consultar los avisos recibidos y distinguir los leidos de los no leidos.

## Criterios de aceptacion

Los AC son los de la biblia (texto literal). La columna «Paso» dice donde se verifica cada uno (numeracion de `plan.md`).

- [ ] AC-030.1 (US-030): NebulaAlert muestra un mensaje en linea con tono, icono, texto y accion; el tono es uno de los cuatro: exito, informacion, advertencia o error. — pasos 1.2, 1.8, 1.9, 1.14
- [ ] AC-030.2 (US-030): NebulaBanner muestra un aviso global fijo en la parte superior que la persona puede descartar. — pasos 1.3, 1.14
- [ ] AC-030.3 (US-030): NebulaResult muestra pantallas de resultado para exito, 403, 404, 500 y sin conexion. — pasos 1.4, 1.14
- [ ] AC-030.4 (US-030): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066. — pasos 1.5 a 1.13
- [ ] AC-031.1 (US-031): NebulaConfirm muestra un dialogo de confirmacion como servicio, con promesa. — pasos 2.1, 2.2, 2.7
- [ ] AC-031.2 (US-031): NebulaPrompt muestra un dialogo que pide un dato antes de continuar. — pasos 2.3, 2.7
- [ ] AC-031.3 (US-031): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066. — pasos 2.4 a 2.12
- [ ] AC-032.1 (US-032): NebulaStatusDot muestra un punto de estado con texto, por ejemplo en linea, ocupado o desconectado. — pasos 3.1, 3.2, 3.15
- [ ] AC-032.2 (US-032): NebulaCounterBadge muestra un contador sobre un icono; con un valor mayor que 99 muestra «99+». — pasos 3.3, 3.15
- [ ] AC-032.3 (US-032): La regla de visibilidad de NebulaCounterBadge, por ejemplo con valor 0, la fija el asistente de la sesion. La fija con el criterio de buenas practicas de codigo y accesibilidad, y Gestion de proyecto la revisa dentro del checklist obligatorio. — pasos 3.4, 3.14 (regla propuesta, pendiente de revision de Gestion de proyecto: pregunta abierta 1 de `design.md`)
- [ ] AC-032.4 (US-032): NebulaTag muestra una etiqueta de categoria sobre los cuatro tonos y NebulaChip muestra una etiqueta seleccionable o removible. — pasos 3.5, 3.6, 3.15
- [ ] AC-032.5 (US-032): NebulaStatusDot, NebulaTag y NebulaChip muestran el estado como sub-estado sobre uno de los cuatro tonos, con icono y texto, y no solo con color. — pasos 3.7, 3.15
- [ ] AC-032.6 (US-032): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066. — pasos 3.8 a 3.14
- [ ] AC-033.1 (US-033): NebulaSkeletonGroup muestra esqueletos prearmados para lista, tarjeta, tabla y formulario. — pasos 4.1, 4.9
- [ ] AC-033.2 (US-033): NebulaProgressRing muestra un progreso circular con el valor al centro. — pasos 4.2, 4.9
- [ ] AC-033.3 (US-033): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066. — pasos 4.3 a 4.8
- [ ] AC-034.1 (US-034): NebulaNotificationCenter muestra una bandeja de notificaciones y distingue las leidas de las no leidas. — pasos 5.1, 5.2, 5.3, 5.4, 5.12
- [ ] AC-034.2 (US-034): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066. — pasos 5.5 a 5.11

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
- [ ] Ningun componente sin probar: sin exencion de presentacion/UI, cobertura 80 % y mutacion 60 % sobre todo el codigo nuevo o modificado (`biblia/notas.md`, decision del usuario 2026-12-02).

## Dependencias de hitos previos

Detener la ejecucion si alguna precondicion no se cumple.

- HITO-001 cerrado: existen `docs/catalog/checklist-validacion-componentes.md` aprobado (AC-066.2) y `docs/catalog/catalogo-subestados.md` aprobado (US-067), y el ADR 0019 (cuatro tonos y 24 px). Comprobable con `ls docs/catalog/` y leyendo el estado del ADR. (supuesto — verificar: rutas fijadas por la decision comun del proyecto)
- HITO-002 cerrado: `packages/ui/src/utils/i18n.ts` exporta `useI18n` y `extendDictionary` (US-052), existe `packages/ui/src/stores/density.ts` y el modo compacto (US-051), `useRegion`/`formatNumber` en `utils/region.ts` (US-070) y el registro de iconos migrado a `@lucide/vue` (US-060). Comprobable con `grep -n "useI18n\|useRegion\|formatNumber" packages/ui/src/index.ts`.
- HITO-003 cerrado: happy-dom y `@vue/test-utils` instalados y `vitest.config.ts` con `environment: 'happy-dom'`, Histoire 1.0.0-beta.2, `@playwright/test` con `packages/ui/e2e/matrix.ts`, `@axe-core/playwright` con `auditStory`, `npm run perf -w @nebulafrw/ui` y el workflow de capturas en CI. Comprobable con `npx vitest run` en `packages/ui` y `ls packages/ui/e2e`.
- El catalogo de HITO-001 incluye `en-linea`, `ocupado` y `desconectado`, y HITO-002 los carga en `utils/status.ts` (con el icono `wifi-off`). Cargador `.vue` de cucumber: HITO-002 paso 1.0.
- Dependencias internas: US-030 a US-034 son independientes entre si salvo: US-031 reutiliza `NModal` existente; US-034 consume NebulaCounterBadge (US-032) para el contador de no leidos y el mapa de tonos de US-030 (`utils/tones.ts`), por lo que el orden es 1, 2, 3, 4, 5.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito. No se renombran los componentes existentes (`NModal`, `NSkeleton`, `NProgress`, `NBadge`, `ToastHost`): los renombra HITO-019. La escala de capas (z-index) y el servicio de capas son de HITO-013 (ADR 0026).
