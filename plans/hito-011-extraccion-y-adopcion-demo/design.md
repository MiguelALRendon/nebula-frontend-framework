# Design — HITO-011 Extracción y adopción por la demo

> Diseno del hito. Modulo: existente `apps/demo`. Cubre FEAT-011.

## Contexto

Verifica la extracción de la carcasa y la tabla y hace que la demo use los componentes nuevos sin alias. La demo conserva sus datos de ejemplo, vistas y estado propio.

## Riesgos y supuestos

Es el primer cambio que rompe la demo si la API de los componentes es incompleta; por eso va después de formularios, tablas y carcasa. Compilar la demo contra el paquete construido (NEBULA_DIST=1) es parte del criterio.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Estrategia de sustitución | Una vista a la vez, con la demo compilando en cada paso | Reemplazo masivo (descartado: no hay forma de aislar una regresión) | sin ADR |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Cada componente cumple los requisitos comunes US-051 a US-057 y el checklist US-066.
- Estados de negocio sobre cuatro tonos con sub-estado, icono y texto (biblia; ver contradiccion con ADR 0006 en el plan de HITO-001).
- Sin comentarios en el codigo (regla .claude/rules/comentarios.md).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
