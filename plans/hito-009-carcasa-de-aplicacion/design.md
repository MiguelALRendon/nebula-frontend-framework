# Design — HITO-009 Carcasa de aplicación

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-004 (carcasa).

## Contexto

Convierte la carcasa de la demo en componentes de la librería: barra lateral, barra superior, pestañas de trabajo y contenedor de aplicación.

## Riesgos y supuestos

Los cuatro dependen de datos y estado de la demo (apps/demo/src/components/layout/ y stores/workspace.ts). Rediseñar la forma en que reciben datos, no solo moverlos.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Estado de pestañas y navegación | Los componentes reciben el árbol y las pestañas por props y emiten eventos; el estado vive en la aplicación | Mover el store workspace.ts a la librería (descartado: es estado de la demo, entendimiento §12) | ADR 0002 |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Cada componente cumple los requisitos comunes US-051 a US-057 y el checklist US-066.
- Estados de negocio sobre cuatro tonos con sub-estado, icono y texto (biblia; ver contradiccion con ADR 0006 en el plan de HITO-001).
- Sin comentarios en el codigo (regla .claude/rules/comentarios.md).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
