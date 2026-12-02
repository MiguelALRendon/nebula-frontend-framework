# Design — HITO-020 Publicación y guías

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-016.

## Contexto

Empaquetado y publicación de @nebula/tokens y @nebula/ui en el registro npm público con Changesets, y guías y manuales públicos.

## Riesgos y supuestos

Publicar es una acción externa irreversible: la primera versión requiere aprobación explícita del solicitante (entendimiento §13) y no se ejecuta desde /bossdream-implement sin ella. El primer consumo real por el generador queda fuera. Decision del usuario: este hito se ejecuta a mano, sin agentes.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Proceso de entrega | Changesets con CI que publica tras aprobación (ADR 0015) | Publicación manual (descartada) | ADR 0015 |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Cada componente cumple los requisitos comunes US-051 a US-057 y el checklist US-066.
- Estados de negocio sobre cuatro tonos con sub-estado, icono y texto (biblia; ver contradiccion con ADR 0006 en el plan de HITO-001).
- Sin comentarios en el codigo (regla .claude/rules/comentarios.md).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
