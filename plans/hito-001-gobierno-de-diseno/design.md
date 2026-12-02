# Design — HITO-001 Gobierno de diseño

> Diseno del hito. Modulo: nuevo `gobierno-de-diseno`. Cubre FEAT-015.

## Contexto

Fija las reglas con las que se acepta cualquier componente: el gobierno por ADR de lo que DESIGN.md no cubre, el checklist obligatorio de validación (US-066) y el catálogo de sub-estados (US-067). Es la fundación de los 19 hitos siguientes: casi toda US de componente depende de US-066.

## Riesgos y supuestos

El checklist y el catálogo los elabora el asistente de la sesión y los aprueba Gestión de proyecto (entendimiento §12). Hasta esa aprobación, «cumplir el checklist» no es comprobable: el hito termina en estado «propuesto, pendiente de aprobación» y la aprobación es una puerta humana, no un paso automatizable.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Dónde viven el checklist y el catálogo | docs/ como documentos Diátaxis referenciados desde docs/ARCHITECTURE.md | Dentro de DESIGN.md (descartado: CLAUDE.md prohíbe modificar DESIGN.md para justificar implementación); como JSON en packages/ (descartado: el checklist lo leen personas, no el runtime) | nuevo ADR |
| Contradicción 5 tonos / 44 px de los ADR 0004-0006 y la constitución contra la biblia (4 tonos, 24 px) | Decision del usuario: cuatro tonos (biblia). Un ADR nuevo reemplaza (supersedes) el ADR 0006 y lo que fija 44 px; editar ADR existentes y constitución requiere aprobación explícita del usuario | Editar los ADR aceptados en sitio (descartado: reescribe historia de decisiones); ignorar la contradicción (descartado: entendimiento §12 la declara riesgo) | ADR nuevo |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Cada componente cumple los requisitos comunes US-051 a US-057 y el checklist US-066.
- Estados de negocio sobre cuatro tonos con sub-estado, icono y texto (biblia; ver contradiccion con ADR 0006 en el plan de HITO-001).
- Sin comentarios en el codigo (regla .claude/rules/comentarios.md).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
