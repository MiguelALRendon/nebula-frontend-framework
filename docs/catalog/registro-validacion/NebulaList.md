# Registro de validación: NebulaList

| Campo | Valor |
|---|---|
| Componente | NebulaList |
| Hito | HITO-008 |
| Fecha | 2026-12-13 |
| Veredicto | no se acepta todavía: CL-15 no cumple hasta que CI mida la mutación; el resto de criterios verificables cumple en local; siguen pendientes la auditoría con lector de pantalla (AC-055.1), WebKit (CI) y las referencias de capturas de CI |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base eff85d1` |
| CL-02 | cumple | Alturas y espaciados por tokens; compacto mide menos que cómodo | `packages/ui/e2e/NebulaList.density.spec.ts` |
| CL-03 | cumple | Filas seleccionables y acciones de al menos 24 px | `packages/ui/e2e/NebulaList.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 y controles e iconos 3:1 en las 8 combinaciones | `packages/ui/e2e/NebulaList.a11y.spec.ts` |
| CL-05 | cumple | Flechas, Inicio, Fin, Espacio y Enter con foco visible; sin selección se opera por las acciones de fila | `packages/ui/e2e/NebulaList.a11y.spec.ts` |
| CL-06 | cumple | El sub-estado opcional pinta icono, texto y tono | `packages/ui/tests/NebulaList.test.ts` |
| CL-07 | cumple | Respeta la regla global de movimiento reducido | `packages/ui/e2e/NebulaList.a11y.spec.ts` |
| CL-08 | cumple | Las acciones de solo icono llevan etiqueta | `packages/ui/e2e/NebulaList.a11y.spec.ts` |
| CL-09 | cumple | Textos de vacío y carga del diccionario es y en | `packages/ui/tests/NebulaList.test.ts` |
| CL-10 | cumple | La meta numérica usa cifras tabulares a la derecha | `packages/ui/tests/NebulaList.test.ts` |
| CL-11 | cumple | Sub-estado del catálogo; un id desconocido no pinta estado | `packages/ui/tests/NebulaList.test.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaList.visual.spec.ts` con las 8 combinaciones (la comparación corre en CI; referencias pendientes de generar) y `packages/ui/e2e/NebulaList.a11y.spec.ts` |
| CL-13 | cumple | Sin desbordamiento a 360 px y ninguna operación se oculta | `packages/ui/e2e/NebulaList.browsers.spec.ts` |
| CL-14 | cumple | Reposo, hover, foco, seleccionado, deshabilitado, cargando y vacío; las filas no tienen estado presionado propio | `packages/ui/src/components/NebulaList.story.vue` |
| CL-15 | no cumple | Cobertura de 80 % cumplida en local; la mutación de 60 % se mide en CI y todavía no se ha ejecutado | `npm run check:changed -w @miguelalrendon/ui -- --base eff85d1` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaList`: JS 19.14 kB, CSS 1.08 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/src/components/NebulaList.story.vue` y `packages/ui/e2e/NebulaList.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Sin bordes estructurales; radios por token | Revisión visual y de estilos |
| CL-22 | cumple | Filas planas; la selección se marca con tinte e iluminación | Revisión visual y de estilos |
| CL-23 | no aplica | Sin superficie flotante propia | - |
| CL-24 | no aplica | Los valores llegan formateados por la aplicación | - |
| CL-25 | cumple | Iconos del registro | `packages/ui/src/components/NebulaList.vue` y `npm run typecheck` |
