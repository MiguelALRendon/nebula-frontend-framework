# Design — HITO-012 Retroalimentación y estado

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-005.

## Contexto

Alerta, banner y resultado; confirmación y petición de dato; indicadores de estado, contador, etiqueta y chip; esqueletos prearmados y progreso circular; centro de notificaciones.

## Riesgos y supuestos

Todo estado de negocio se muestra sobre uno de cuatro tonos con icono y texto (US-053). El centro de notificaciones convive con el servicio notify existente.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Centro de notificaciones | Se alimenta del store de toasts existente | Store nuevo paralelo (descartado: duplica stores/toasts.ts) | sin ADR |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Cada componente cumple los requisitos comunes US-051 a US-057 y el checklist US-066.
- Estados de negocio sobre cuatro tonos con sub-estado, icono y texto (biblia; ver contradiccion con ADR 0006 en el plan de HITO-001).
- Sin comentarios en el codigo (regla .claude/rules/comentarios.md).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
