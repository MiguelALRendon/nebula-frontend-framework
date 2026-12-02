# Design — HITO-019 Actualización de los 26 existentes

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-010.

## Contexto

Lleva los 22 componentes y las 4 gráficas existentes a la definición de terminado completa: densidad, cifras tabulares, sub-estados, textos traducibles, pruebas al 80 %/60 % y documentación en el catálogo.

## Riesgos y supuestos

Decision del usuario: el renombrado de los 26 existentes al prefijo Nebula es obligatorio para ajustarse a la biblia (AC-048.1). Hoy se exportan como NButton, AreaChart, FloatingBar... en packages/ui/src/index.ts:7-31. Hasta este hito, HITO-004 a HITO-018 componen sobre los nombres N* actuales y deben actualizarse aqui. Renombrar cambia la API publica (ADR 0009), pero nada se ha publicado aun (HITO-020), asi que el unico consumidor es la demo.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Renombrado de los 26 existentes | Renombrar todos al prefijo Nebula sin alias, en el primer increment del hito; se actualizan importaciones en packages/ui, pruebas y la demo en el mismo cambio | Alias N* deprecados (descartado: nada publicado, el alias solo agrega deuda); no renombrar (descartado por el usuario: contradice la biblia) | ADR nuevo que reemplaza la convencion de nombres de ADR 0009 |
| Momento del renombrado | HITO-019, antes de actualizar densidad y cifras | Adelantarlo a HITO-002 (descartado por ahora: obliga a reabrir el orden de hitos ya confirmado; recomendable solo si el churn de HITO-004 a HITO-018 resulta caro) | sin ADR |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Cada componente cumple los requisitos comunes US-051 a US-057 y el checklist US-066.
- Estados de negocio sobre cuatro tonos con sub-estado, icono y texto (biblia; ver contradiccion con ADR 0006 en el plan de HITO-001).
- Sin comentarios en el codigo (regla .claude/rules/comentarios.md).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
