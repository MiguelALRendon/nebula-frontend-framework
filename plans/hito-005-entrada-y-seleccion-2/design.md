# Design — HITO-005 Entrada y selección II

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-001 (parte 2).

## Contexto

Segunda mitad de FEAT-001: campo con búsqueda asíncrona, selección múltiple y etiquetas libres, selección jerárquica, valoración, código de verificación y carga de archivos.

## Riesgos y supuestos

NebulaFileUpload y NebulaCombobox traen funciones por defecto que, si la aplicación no guarda ni envía, solo muestran estados sin efecto real (entendimiento §12). Debe quedar documentado y cubierto con pruebas de comportamiento por defecto.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Búsqueda asíncrona | El componente no conoce la fuente: recibe una función de carga por prop y gestiona estados de carga/vacío/error | Cliente HTTP incluido (descartado: la librería no conoce el backend, ADR 0002) | ADR 0002 |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Cada componente cumple los requisitos comunes US-051 a US-057 y el checklist US-066.
- Estados de negocio sobre cuatro tonos con sub-estado, icono y texto (biblia; ver contradiccion con ADR 0006 en el plan de HITO-001).
- Sin comentarios en el codigo (regla .claude/rules/comentarios.md).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
