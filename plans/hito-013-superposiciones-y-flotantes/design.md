# Design — HITO-013 Superposiciones y flotantes

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-006.

## Contexto

Panel lateral, superficie anclada y menú contextual; hoja inferior, vista ampliada y ayuda de atajos; administrador de ventanas; recorrido guiado.

## Riesgos y supuestos

Gestión de foco y capas (z-index, trampas de foco, Escape) es el punto más frágil de accesibilidad. Debe pasar el checklist de HITO-001.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Apilado de capas | Un administrador único de capas compartido | z-index por componente (descartado: choques entre superposiciones) | sin ADR |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Cada componente cumple los requisitos comunes US-051 a US-057 y el checklist US-066.
- Estados de negocio sobre cuatro tonos con sub-estado, icono y texto (biblia; ver contradiccion con ADR 0006 en el plan de HITO-001).
- Sin comentarios en el codigo (regla .claude/rules/comentarios.md).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
