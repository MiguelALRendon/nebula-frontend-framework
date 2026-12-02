# Design — HITO-007 Tablas y filtros

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-003 (parte 1).

## Contexto

Convierte la tabla de la demo en NebulaTable genérica y añade paginación, barra de herramientas, selector de columnas, chips de filtro y constructor de consultas.

## Riesgos y supuestos

La tabla hoy vive en la demo y depende de sus datos (entendimiento §12): exige rediseñar cómo recibe datos, no moverla de carpeta. NebulaColumnChooser guarda sin efecto real si la aplicación no persiste.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Origen de NebulaTable | Rediseñar desde cero la API genérica tomando la tabla de la demo como referencia visual | Mover el archivo tal cual (descartado: acoplado a datos de la demo) | ADR 0002 |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Cada componente cumple los requisitos comunes US-051 a US-057 y el checklist US-066.
- Estados de negocio sobre cuatro tonos con sub-estado, icono y texto (biblia; ver contradiccion con ADR 0006 en el plan de HITO-001).
- Sin comentarios en el codigo (regla .claude/rules/comentarios.md).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
