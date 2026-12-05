# Spec — HITO-015 Indicadores y proceso

> QUE y POR QUE. Sin codigo. Origen: biblia del proyecto `sistema-diseno-nebula` (FEAT-008, `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:58-59`); agrupamiento: propuesta del planner confirmada por el usuario (`.bossdream-project/hitos.json`).

## Problema

El generador de interfaces del ERP necesita siete componentes agnosticos del dominio para mostrar indicadores clave, la secuencia de eventos de un registro, las etapas de un documento, su historial de aprobaciones, la comparacion antes/despues de un registro, la actividad reciente y la conversacion sobre un registro. La libreria solo muestra datos y estados que recibe; no conoce estados de negocio ni persiste nada.

## Dependencias de hitos previos (detener si no estan cerrados)

HITO-001, HITO-002, HITO-003, HITO-004, HITO-005 y HITO-012 — detener si no estan cerrados. Precondiciones comprobables:

- HITO-004, HITO-005 y HITO-012 (dependencia de reutilizacion): existen `NebulaTextarea.vue`, `NebulaFileUpload.vue`, `NebulaTag.vue` y `utils/tones.ts`.

- HITO-001: existen `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md` y el checklist esta aprobado por Gestion de proyecto (AC-066.2, `requerimientos.md:1546`). Si no, detener. El resultado de validar cada componente se registra en `docs/catalog/registro-validacion/<componente>.md`. Tambien debe existir el ADR 0019 (cuatro tonos y 24 px), que reemplaza al ADR 0006 y lo de 44 px en los ADR 0004 y 0010.
- HITO-002: existen el diccionario de textos inyectable (US-052), la densidad cómoda/compacta (US-051), los formatos regionales (US-070) y los iconos Lucide (US-060, ADR 0020). Comprobar con `grep -rn "density" packages/tokens/css` y `ls packages/ui/src/utils/{i18n.ts,region.ts,status.ts}`.
- HITO-003: instalados happy-dom, @vue/test-utils, Histoire 1.0.0-beta.2, @playwright/test, @axe-core/playwright, Stryker con `src/components/**` y los umbrales (hoy `packages/ui/vitest.config.ts:9` aun usa jsdom: si sigue asi, detener).

Dependencias entre US declaradas en la biblia (todas externas al hito): US-043..046 dependen de US-066 y de US-051 a US-057 (`requerimientos.md:1036, 1057, 1079, 1100`); US-044 ademas usa el catalogo de sub-estados US-067 (via US-053, `requerimientos.md:1253`). Entre las cuatro US del hito no hay dependencia; solo coexistencia: NebulaStat compone el `Sparkline` existente (ver design.md).

## Comportamiento esperado

- **US-043 — Indicador clave y linea de tiempo** (FEAT-008): NebulaStat y NebulaTimeline.
- **US-044 — Etapas de documento e historial de aprobaciones** (FEAT-008): NebulaStatusPipeline y NebulaApprovalTrail.
- **US-045 — Comparacion de valores y flujo de actividad** (FEAT-008): NebulaDiffViewer y NebulaActivityFeed.
- **US-046 — Hilo de comentarios** (FEAT-008): NebulaCommentThread con menciones, respuestas y adjuntos.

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

Requisitos comunes que "cumplir US-051 a US-057" implica aqui (biblia `requerimientos.md`): objetivo tactil 24x24 px, comodo por defecto y compacto (AC-051.1/.2, lineas 1211-1212; 44 px no se exige, AC-051.4, linea 1214); diccionario inyectable es/en (AC-052.1, linea 1235); cifras tabulares a la derecha y estados sobre cuatro tonos con icono y texto (AC-053.1-.3, lineas 1257-1259); catalogo Histoire y matriz de capturas (AC-054.1-.3, lineas 1280-1282); contraste 4.5:1 y 3:1, foco, teclado, movimiento reducido y lector de pantalla (AC-055.1-.3, lineas 1301-1303); umbrales 80 %/60 % (AC-056.1, linea 1324); presupuesto de peso por punto de entrada (AC-057.1-.4, lineas 1347-1350). La tabla componente x requisito esta en design.md.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion, persistencia de comentarios y adjuntos, catalogo de estados de negocio (lo define el consumidor), renombrado de componentes existentes (HITO-019) y cualquier US de otro hito.
