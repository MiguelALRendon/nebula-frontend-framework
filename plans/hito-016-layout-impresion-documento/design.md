# Design — HITO-016 Layout, impresión y documento

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-009, FEAT-018.

## Contexto

Separador, primitivos de disposición, zona desplazable y representación de atajos de teclado, más la vista de impresión y el visor de documentos.

## Riesgos y supuestos

NebulaDocumentViewer puede necesitar una biblioteca pesada (PDF): decisión sujeta a ADR 0014 y al presupuesto de rendimiento. NebulaLightbox queda solo para imágenes.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Visor de documentos | Punto de entrada separado cargado bajo demanda | Dependencia siempre cargada (descartado: rompe el presupuesto de entrada) | ADR 0014 |
| Biblioteca del visor de documentos | pdfjs-dist 6.5.438 (Apache-2.0, Node >=22.13) con worker bajo demanda en punto de entrada propio | Visor del navegador por iframe (descartado: no controlable ni accesible por teclado de forma uniforme) | ADR corto por biblioteca (ADR 0014) |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Cada componente cumple los requisitos comunes US-051 a US-057 y el checklist US-066.
- Estados de negocio sobre cuatro tonos con sub-estado, icono y texto (biblia; ver contradiccion con ADR 0006 en el plan de HITO-001).
- Sin comentarios en el codigo (regla .claude/rules/comentarios.md).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
