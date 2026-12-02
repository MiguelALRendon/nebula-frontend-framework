# Design — HITO-004 Entrada y selección I

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-001 (parte 1).

## Contexto

Primera mitad de FEAT-001: elección única y grupos de casillas, deslizadores, entradas numéricas, con máscara, búsqueda y área de texto, y selectores de fecha, hora y periodo.

## Riesgos y supuestos

NebulaMaskedInput depende de los formatos regionales de US-070 (HITO-002). Primeros componentes nuevos de la librería: fijan el patrón que repetirán los 130 restantes.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Convención de archivo y nombre | Nebula<Nombre>.vue en packages/ui/src/components/ con prefijo Nebula, según la biblia | Prefijo N como los existentes (NButton.vue): descartado, la biblia fija el prefijo Nebula (entendimiento y requerimientos, epic) | sin ADR: lo fija la biblia |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Cada componente cumple los requisitos comunes US-051 a US-057 y el checklist US-066.
- Estados de negocio sobre cuatro tonos con sub-estado, icono y texto (biblia; ver contradiccion con ADR 0006 en el plan de HITO-001).
- Sin comentarios en el codigo (regla .claude/rules/comentarios.md).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
