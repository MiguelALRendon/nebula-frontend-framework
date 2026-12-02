# Design — HITO-017 Componentes complejos I

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-017 (parte 1).

## Contexto

Diagrama de Gantt, agenda de recursos, organigrama, editor de texto enriquecido y editor de flujos.

## Riesgos y supuestos

Diez componentes de mayor complejidad con bibliotecas pesadas (entendimiento §12). Cada biblioteca debe justificarse y cargarse bajo demanda, sin tocar el presupuesto de los demás puntos de entrada.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Bibliotecas de terceros | Una decisión por componente bajo ADR 0014, cargada por punto de entrada propio | Todas en el bundle principal (descartado: rompe el presupuesto) | ADR 0014 |
| Biblioteca del Gantt | frappe-gantt 1.2.2 (MIT) si pasa teclado y WCAG 2.2 AA; si no, SVG propio (supuesto - verificar) | Gantt comercial (descartado: licencia) | ADR corto por biblioteca (ADR 0014) |
| Editor de texto enriquecido y editor de flujos | Tiptap (@tiptap/vue-3 3.35.1, MIT) y @vue-flow/core 1.48.2 (MIT) | Editores propios (descartado: costo desproporcionado) | ADR corto por biblioteca (ADR 0014) |
| Agenda de recursos y organigrama | SVG propio sin dependencia nueva | Bibliotecas externas (descartadas: peso y accesibilidad) | sin ADR |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Cada componente cumple los requisitos comunes US-051 a US-057 y el checklist US-066.
- Estados de negocio sobre cuatro tonos con sub-estado, icono y texto (biblia; ver contradiccion con ADR 0006 en el plan de HITO-001).
- Sin comentarios en el codigo (regla .claude/rules/comentarios.md).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
